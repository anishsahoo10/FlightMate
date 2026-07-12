package com.flightmate.service;

import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.LocalTime;
import java.time.format.DateTimeFormatter;
import java.time.format.DateTimeParseException;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/**
 * Parses raw OCR text to extract structured flight details.
 *
 * Uses a set of regex patterns common to airline boarding passes / e-tickets.
 * All fields are optional — any that can't be found return null so the user
 * can fill them in manually on the confirmation screen.
 */
@Slf4j
@Service
public class FlightParserService {

    // ── Flight number: e.g. "AI 302", "6E-456", "EK123" ─────────────────────
    private static final Pattern FLIGHT_NUMBER = Pattern.compile(
            "\\b([A-Z]{2}[\\s-]?\\d{1,4})\\b"
    );

    // ── Date patterns ─────────────────────────────────────────────────────────
    private static final List<DateTimeFormatter> DATE_FORMATS = List.of(
            DateTimeFormatter.ofPattern("dd MMM yyyy"),
            DateTimeFormatter.ofPattern("dd-MMM-yyyy"),
            DateTimeFormatter.ofPattern("yyyy-MM-dd"),
            DateTimeFormatter.ofPattern("dd/MM/yyyy"),
            DateTimeFormatter.ofPattern("MM/dd/yyyy"),
            DateTimeFormatter.ofPattern("d MMM yyyy"),
            DateTimeFormatter.ofPattern("dd MMM yy")
    );

    private static final Pattern DATE_REGEX = Pattern.compile(
            "\\b(\\d{1,2}[\\s/-](?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[\\s/-]\\d{2,4}" +
            "|\\d{4}-\\d{2}-\\d{2}" +
            "|\\d{1,2}/\\d{1,2}/\\d{2,4})\\b",
            Pattern.CASE_INSENSITIVE
    );

    // ── Time patterns: "14:35", "02:30 PM" ────────────────────────────────────
    private static final List<DateTimeFormatter> TIME_FORMATS = List.of(
            DateTimeFormatter.ofPattern("HH:mm"),
            DateTimeFormatter.ofPattern("hh:mm a"),
            DateTimeFormatter.ofPattern("hh:mma"),
            DateTimeFormatter.ofPattern("H:mm")
    );

    private static final Pattern TIME_REGEX = Pattern.compile(
            "\\b(\\d{1,2}:\\d{2}(?:\\s?[APap][Mm])?)\\b"
    );

    // ── Airport: 3-letter IATA code ───────────────────────────────────────────
    private static final Pattern AIRPORT_PAIR = Pattern.compile(
            "\\b([A-Z]{3})\\s*[-–→>]+\\s*([A-Z]{3})\\b"
    );
    private static final Pattern SINGLE_AIRPORT = Pattern.compile("\\b([A-Z]{3})\\b");

    // ── International keywords — more specific to avoid false positives ──────
    // We avoid matching just "international" since many domestic airport names
    // contain that word (e.g. "Indira Gandhi International Airport")
    private static final List<String> INTERNATIONAL_KEYWORDS = List.of(
            "visa required",
            "passport number",
            "customs",
            "immigration",
            "international terminal",
            "intl terminal",
            "boarding pass - international",
            "international flight",
            "foreign nationals"
    );

    // IATA airport codes that are always international entry points
    private static final List<String> INTERNATIONAL_AIRPORTS = List.of(
            // Major international hubs (sample — not domestic-only)
            "JFK","LHR","CDG","DXB","SIN","HKG","NRT","SYD","FRA","AMS",
            "ICN","PVG","BKK","KUL","DEL","BOM","MAA","BLR","HYD","CCU",
            "CMB","KTM","DAC","KHI","LHE","ISB","CGP","RGN","MLE"
    );

    public Map<String, Object> parse(String rawText) {
        Map<String, Object> result = new HashMap<>();
        if (rawText == null || rawText.isBlank()) return result;

        String text = rawText.trim();

        result.put("flightNumber", extractFlightNumber(text));
        result.put("departureDate", extractDate(text));
        result.put("departureTime", extractTime(text));

        String[] airports = extractAirports(text);
        result.put("departureAirport", airports[0]);
        result.put("arrivalAirport", airports[1]);
        result.put("flightType", detectFlightType(text));

        log.debug("Parsed flight data: {}", result);
        return result;
    }

    // ── Extractors ─────────────────────────────────────────────────────────────

    private String extractFlightNumber(String text) {
        Matcher m = FLIGHT_NUMBER.matcher(text);
        if (m.find()) {
            return m.group(1).replaceAll("\\s+", "").toUpperCase();
        }
        return null;
    }

    private LocalDate extractDate(String text) {
        Matcher m = DATE_REGEX.matcher(text);
        while (m.find()) {
            String candidate = m.group(1).trim();
            for (DateTimeFormatter fmt : DATE_FORMATS) {
                try {
                    return LocalDate.parse(candidate, fmt);
                } catch (DateTimeParseException ignored) {}
            }
        }
        return null;
    }

    private LocalTime extractTime(String text) {
        Matcher m = TIME_REGEX.matcher(text);
        while (m.find()) {
            String candidate = m.group(1).trim();
            for (DateTimeFormatter fmt : TIME_FORMATS) {
                try {
                    return LocalTime.parse(candidate, fmt);
                } catch (DateTimeParseException ignored) {}
            }
        }
        return null;
    }

    private String[] extractAirports(String text) {
        // Prefer explicit "DEP → ARR" pattern
        Matcher pair = AIRPORT_PAIR.matcher(text);
        if (pair.find()) {
            return new String[]{ pair.group(1), pair.group(2) };
        }

        // Fall back: collect all 3-letter codes and take first two
        Matcher single = SINGLE_AIRPORT.matcher(text);
        String dep = null, arr = null;
        while (single.find()) {
            String code = single.group(1);
            // Filter out common non-airport uppercase abbreviations
            if (code.matches("[A-Z]{3}") && !isCommonAbbreviation(code)) {
                if (dep == null) dep = code;
                else if (!code.equals(dep)) { arr = code; break; }
            }
        }
        return new String[]{ dep, arr };
    }

    private String detectFlightType(String text) {
        String lower = text.toLowerCase();

        // Check for specific international-only phrases
        for (String keyword : INTERNATIONAL_KEYWORDS) {
            if (lower.contains(keyword)) return "INTERNATIONAL";
        }

        // Check if extracted airport codes are known international airports
        String[] airports = extractAirports(text);
        for (String airport : airports) {
            if (airport != null && INTERNATIONAL_AIRPORTS.contains(airport.toUpperCase())) {
                // Only flag as international if BOTH airports are outside India,
                // or if one airport is clearly a foreign hub
                // Simple heuristic: if one airport is not in the Indian domestic list, it's international
                if (!isIndianDomesticAirport(airport.toUpperCase())) {
                    return "INTERNATIONAL";
                }
            }
        }

        return "DOMESTIC";
    }

    // Common Indian domestic airport codes — if both origin and destination
    // are in this list, the flight is domestic
    private static final List<String> INDIAN_DOMESTIC_AIRPORTS = List.of(
            "DEL","BOM","MAA","BLR","HYD","CCU","COK","AMD","PNQ","GOI",
            "JAI","LKO","PAT","BHO","IXC","ATQ","SXR","IXB","GAU","IXZ",
            "IXR","BBI","VTZ","IXA","IXU","NAG","IXM","TRV","TRZ","IXE",
            "VGA","RPR","JDH","UDR","JGA","IXS","IXJ","DIB","SHL","IMF",
            "IXL","IXY","BDQ","STV","RAJ","GWL","IDR","IXG","HBX","CDP"
    );

    private boolean isIndianDomesticAirport(String code) {
        return INDIAN_DOMESTIC_AIRPORTS.contains(code);
    }

    private boolean isCommonAbbreviation(String code) {
        // Filter tokens that are common English words / abbreviations, not airport codes
        List<String> exclude = List.of(
                "THE","AND","FOR","NOT","ARE","BUT","YES","PDF","IMG","OCR",
                "SUN","MON","TUE","WED","THU","FRI","SAT","JAN","FEB","MAR",
                "APR","MAY","JUN","JUL","AUG","SEP","OCT","NOV","DEC"
        );
        return exclude.contains(code);
    }
}
