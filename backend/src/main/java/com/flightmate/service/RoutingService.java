package com.flightmate.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.net.URI;
import java.net.URLEncoder;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.time.Duration;

/**
 * Routing service using 100% free, no-key APIs:
 *
 *  Geocoding : Nominatim (OpenStreetMap) — https://nominatim.openstreetmap.org
 *  Routing   : OSRM public API           — https://router.project-osrm.org
 *
 * No API key, no billing, no registration required.
 * Usage policy: max 1 req/sec, must set User-Agent (we use "FlightMate/1.0").
 */
@Slf4j
@Service
public class RoutingService {

    @Value("${app.routing.nominatim-url:https://nominatim.openstreetmap.org}")
    private String nominatimUrl;

    @Value("${app.routing.osrm-url:https://router.project-osrm.org}")
    private String osrmUrl;

    private static final String USER_AGENT = "FlightMate/1.0 (contact@flightmate.dev)";

    private final HttpClient httpClient = HttpClient.newBuilder()
            .connectTimeout(Duration.ofSeconds(15))
            .build();

    private final ObjectMapper objectMapper = new ObjectMapper();

    // ── Geocoding via Nominatim ───────────────────────────────────────────────

    /**
     * Convert address → [longitude, latitude].
     * Returns null if not found or call fails.
     */
    public double[] geocode(String address) {
        try {
            String encoded = URLEncoder.encode(address, StandardCharsets.UTF_8);
            String url = nominatimUrl + "/search"
                    + "?q=" + encoded
                    + "&format=json"
                    + "&limit=1"
                    + "&addressdetails=0";

            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create(url))
                    .header("User-Agent", USER_AGENT)
                    .header("Accept", "application/json")
                    .GET()
                    .build();

            HttpResponse<String> response = httpClient.send(
                    request, HttpResponse.BodyHandlers.ofString());

            if (response.statusCode() != 200) {
                log.warn("Nominatim returned HTTP {}", response.statusCode());
                return null;
            }

            JsonNode results = objectMapper.readTree(response.body());
            if (!results.isArray() || results.size() == 0) {
                log.warn("Nominatim: no results for '{}'", address);
                return null;
            }

            double lat = results.get(0).path("lat").asDouble();
            double lon = results.get(0).path("lon").asDouble();
            log.info("Nominatim geocoded '{}' → lat={}, lon={}", address, lat, lon);

            // Return as [lng, lat] (standard GeoJSON order)
            return new double[]{lon, lat};

        } catch (Exception e) {
            log.error("Nominatim geocode error for '{}': {}", address, e.getMessage());
            return null;
        }
    }

    // ── Routing via OSRM ─────────────────────────────────────────────────────

    /**
     * Calculate driving duration and distance between two points.
     * Coordinates: [longitude, latitude]
     * Returns null if routing fails.
     */
    public RouteResult getDrivingRoute(double[] origin, double[] destination) {
        try {
            // OSRM URL format: /route/v1/driving/{lng,lat};{lng,lat}
            String url = osrmUrl + "/route/v1/driving/"
                    + origin[0] + "," + origin[1] + ";"
                    + destination[0] + "," + destination[1]
                    + "?overview=false&annotations=false";

            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create(url))
                    .header("User-Agent", USER_AGENT)
                    .header("Accept", "application/json")
                    .GET()
                    .build();

            HttpResponse<String> response = httpClient.send(
                    request, HttpResponse.BodyHandlers.ofString());

            if (response.statusCode() != 200) {
                log.warn("OSRM returned HTTP {}", response.statusCode());
                return null;
            }

            JsonNode root = objectMapper.readTree(response.body());
            String code = root.path("code").asText();
            if (!"Ok".equals(code)) {
                log.warn("OSRM code: {}", code);
                return null;
            }

            JsonNode route = root.path("routes").get(0);
            double durationSeconds = route.path("duration").asDouble();
            double distanceMeters  = route.path("distance").asDouble();

            int durationMinutes = (int) Math.ceil(durationSeconds / 60.0);
            double distanceKm   = Math.round((distanceMeters / 1000.0) * 10.0) / 10.0;

            log.info("OSRM route: {} min, {} km", durationMinutes, distanceKm);
            return new RouteResult(durationMinutes, distanceKm);

        } catch (Exception e) {
            log.error("OSRM routing error: {}", e.getMessage());
            return null;
        }
    }

    // ── Route geometry for map display ───────────────────────────────────────

    /**
     * Get the encoded polyline geometry for drawing the route on the map.
     * Returns null if the call fails.
     */
    public String getRouteGeometry(double[] origin, double[] destination) {
        try {
            String url = osrmUrl + "/route/v1/driving/"
                    + origin[0] + "," + origin[1] + ";"
                    + destination[0] + "," + destination[1]
                    + "?overview=full&geometries=geojson&annotations=false";

            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create(url))
                    .header("User-Agent", USER_AGENT)
                    .header("Accept", "application/json")
                    .GET()
                    .build();

            HttpResponse<String> response = httpClient.send(
                    request, HttpResponse.BodyHandlers.ofString());

            if (response.statusCode() != 200) return null;

            JsonNode root = objectMapper.readTree(response.body());
            // Return the full route JSON so the frontend can render the polyline
            JsonNode geometry = root.path("routes").get(0).path("geometry");
            return objectMapper.writeValueAsString(geometry);

        } catch (Exception e) {
            log.error("OSRM geometry error: {}", e.getMessage());
            return null;
        }
    }

    public record RouteResult(int durationMinutes, double distanceKm) {}
}
