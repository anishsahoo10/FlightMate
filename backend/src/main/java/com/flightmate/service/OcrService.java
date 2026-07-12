package com.flightmate.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.extern.slf4j.Slf4j;
import org.apache.pdfbox.Loader;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.text.PDFTextStripper;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.*;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.concurrent.TimeUnit;

/**
 * OCR / text extraction service.
 *
 * Priority order:
 *  1. PDF files    → Apache PDFBox (pure Java, no API key, always works)
 *  2. Image files  → OCR.space API if api-key is set (free: 25k req/month)
 *                  → Tesseract CLI fallback if installed locally
 *                  → Returns "" if neither is available (manual entry)
 *
 * To enable OCR.space:
 *   1. Get free key at https://ocr.space/ocrapi/freekey
 *   2. Set app.ocr.api-key in application.yml
 */
@Slf4j
@Service
public class OcrService {

    @Value("${app.ocr.api-key:}")
    private String ocrApiKey;

    @Value("${app.ocr.api-url:https://api.ocr.space/parse/image}")
    private String ocrApiUrl;

    @Value("${app.tesseract.executable:C:/Program Files/Tesseract-OCR/tesseract.exe}")
    private String tesseractExe;

    private final ObjectMapper objectMapper = new ObjectMapper();

    /** Main entry point — routes to the right extractor. */
    public String extractText(MultipartFile file) {
        String name = file.getOriginalFilename() == null ? "" : file.getOriginalFilename().toLowerCase();
        String contentType = file.getContentType() == null ? "" : file.getContentType().toLowerCase();

        boolean isPdf = contentType.contains("pdf") || name.endsWith(".pdf");

        if (isPdf) {
            // PDFBox always works for PDFs — no external dependency
            return extractFromPdf(file);
        } else {
            // For images: try OCR.space first, then Tesseract, then give up gracefully
            if (ocrApiKey != null && !ocrApiKey.isBlank()) {
                String result = extractViaOcrSpace(file);
                if (!result.isBlank()) return result;
                log.warn("OCR.space returned empty result, trying Tesseract fallback");
            }
            return extractFromImageTesseract(file);
        }
    }

    // ── 1. PDFBox ─────────────────────────────────────────────────────────────

    private String extractFromPdf(MultipartFile file) {
        try {
            byte[] bytes = file.getBytes();
            try (PDDocument doc = Loader.loadPDF(bytes)) {
                PDFTextStripper stripper = new PDFTextStripper();
                stripper.setSortByPosition(true);
                String text = stripper.getText(doc).trim();
                log.info("PDFBox extracted {} chars from '{}'", text.length(), file.getOriginalFilename());
                return text;
            }
        } catch (Throwable e) {
            log.warn("PDFBox failed for '{}': {}", file.getOriginalFilename(), e.getMessage());
            return "";
        }
    }

    // ── 2. OCR.space API ──────────────────────────────────────────────────────

    private String extractViaOcrSpace(MultipartFile file) {
        try {
            // Build multipart POST request to OCR.space
            String boundary = "----FlightMateBoundary" + System.currentTimeMillis();
            URL url = new URL(ocrApiUrl);
            HttpURLConnection conn = (HttpURLConnection) url.openConnection();
            conn.setDoOutput(true);
            conn.setRequestMethod("POST");
            conn.setRequestProperty("Content-Type", "multipart/form-data; boundary=" + boundary);
            conn.setConnectTimeout(15_000);
            conn.setReadTimeout(30_000);

            try (OutputStream out = conn.getOutputStream();
                 PrintWriter writer = new PrintWriter(new OutputStreamWriter(out, "UTF-8"), true)) {

                // apikey field
                writer.append("--").append(boundary).append("\r\n");
                writer.append("Content-Disposition: form-data; name=\"apikey\"").append("\r\n\r\n");
                writer.append(ocrApiKey).append("\r\n");

                // language field
                writer.append("--").append(boundary).append("\r\n");
                writer.append("Content-Disposition: form-data; name=\"language\"").append("\r\n\r\n");
                writer.append("eng").append("\r\n");

                // isOverlayRequired
                writer.append("--").append(boundary).append("\r\n");
                writer.append("Content-Disposition: form-data; name=\"isOverlayRequired\"").append("\r\n\r\n");
                writer.append("false").append("\r\n");

                // file field
                String filename = file.getOriginalFilename() != null ? file.getOriginalFilename() : "ticket.jpg";
                writer.append("--").append(boundary).append("\r\n");
                writer.append("Content-Disposition: form-data; name=\"file\"; filename=\"").append(filename).append("\"").append("\r\n");
                writer.append("Content-Type: ").append(file.getContentType()).append("\r\n\r\n");
                writer.flush();

                out.write(file.getBytes());
                out.flush();

                writer.append("\r\n");
                writer.append("--").append(boundary).append("--").append("\r\n");
                writer.flush();
            }

            int status = conn.getResponseCode();
            if (status != 200) {
                log.warn("OCR.space returned HTTP {}", status);
                return "";
            }

            // Parse JSON response
            try (InputStream in = conn.getInputStream()) {
                JsonNode root = objectMapper.readTree(in);
                JsonNode results = root.path("ParsedResults");
                if (results.isArray() && results.size() > 0) {
                    String text = results.get(0).path("ParsedText").asText("").trim();
                    log.info("OCR.space extracted {} chars from '{}'", text.length(), file.getOriginalFilename());
                    return text;
                }
                // Check for error
                String errorMsg = root.path("ErrorMessage").asText("");
                if (!errorMsg.isBlank()) {
                    log.warn("OCR.space error: {}", errorMsg);
                }
            }
            return "";

        } catch (Throwable e) {
            log.warn("OCR.space call failed for '{}': {}", file.getOriginalFilename(), e.getMessage());
            return "";
        }
    }

    // ── 3. Tesseract CLI fallback ─────────────────────────────────────────────

    private String extractFromImageTesseract(MultipartFile file) {
        Path tempIn  = null;
        Path tempOut = null;
        try {
            // Check if Tesseract is installed
            File exe = new File(tesseractExe);
            if (!exe.exists()) {
                log.info("Tesseract not found at '{}'. Skipping image OCR.", tesseractExe);
                return "";
            }

            String suffix = getSuffix(file.getOriginalFilename());
            tempIn  = Files.createTempFile("ocr_in_",  suffix);
            tempOut = Files.createTempFile("ocr_out_", "");
            file.transferTo(tempIn.toFile());

            ProcessBuilder pb = new ProcessBuilder(
                    tesseractExe,
                    tempIn.toAbsolutePath().toString(),
                    tempOut.toAbsolutePath().toString(),
                    "-l", "eng"
            );
            pb.redirectErrorStream(true);
            Process proc = pb.start();

            boolean finished = proc.waitFor(30, TimeUnit.SECONDS);
            if (!finished) {
                proc.destroyForcibly();
                log.warn("Tesseract timed out for '{}'", file.getOriginalFilename());
                return "";
            }

            Path txtFile = Path.of(tempOut.toAbsolutePath() + ".txt");
            if (Files.exists(txtFile)) {
                String text = Files.readString(txtFile).trim();
                Files.deleteIfExists(txtFile);
                log.info("Tesseract extracted {} chars from '{}'", text.length(), file.getOriginalFilename());
                return text;
            }
            return "";

        } catch (Throwable e) {
            log.warn("Tesseract failed for '{}': {}", file.getOriginalFilename(), e.getMessage());
            return "";
        } finally {
            deleteSilently(tempIn);
            deleteSilently(tempOut);
        }
    }

    // ── Helpers ───────────────────────────────────────────────────────────────

    private String getSuffix(String filename) {
        if (filename == null) return ".tmp";
        int dot = filename.lastIndexOf('.');
        return dot >= 0 ? filename.substring(dot) : ".tmp";
    }

    private void deleteSilently(Path path) {
        if (path == null) return;
        try { Files.deleteIfExists(path); } catch (Exception ignored) {}
    }
}
