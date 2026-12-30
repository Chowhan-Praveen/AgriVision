package com.agrisense.controller;

import com.agrisense.dto.ApiResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.client.RestClientException;
import org.springframework.web.client.RestTemplate;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

/**
 * Live weather (Open-Meteo, no API key required), weather-based disease risk, and itemized profit endpoints.
 */
@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
@Slf4j
public class IntelligenceController {

    private final RestTemplate restTemplate;

    @Value("${agrisense.ai-service-url:http://localhost:8000}")
    private String aiServiceUrl;

    @GetMapping("/weather/live")
    public ResponseEntity<ApiResponse<Map<String, Object>>> liveWeather(
            @RequestParam(defaultValue = "17.9689") double lat,
            @RequestParam(defaultValue = "79.5941") double lon,
            @RequestParam(defaultValue = "Warangal, Telangana, India") String location
    ) {
        String url = String.format(
                "https://api.open-meteo.com/v1/forecast?latitude=%.4f&longitude=%.4f"
                        + "&current=temperature_2m,relative_humidity_2m,precipitation,wind_speed_10m,weather_code"
                        + "&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,precipitation_probability_max,wind_speed_10m_max"
                        + "&timezone=Asia/Kolkata&forecast_days=7",
                lat, lon
        );
        try {
            Map<?, ?> raw = restTemplate.getForObject(url, Map.class);
            if (raw != null && raw.get("current") instanceof Map<?, ?> current) {
                Map<String, Object> result = new LinkedHashMap<>();
                result.put("location", location);
                result.put("latitude", lat);
                result.put("longitude", lon);
                result.put("current", current);
                result.put("daily", raw.get("daily"));
                result.put("provider", "Open-Meteo (https://open-meteo.com)");
                return ResponseEntity.ok(ApiResponse.ok(result, "LIVE", "Live forecast from Open-Meteo API"));
            }
        } catch (RestClientException ex) {
            log.warn("Open-Meteo unavailable: {}", ex.getMessage());
        }
        return ResponseEntity.status(503).body(ApiResponse.fail(
                "Live weather provider (Open-Meteo) is temporarily unavailable."
        ));
    }

    @PostMapping("/disease-risk")
    public ResponseEntity<ApiResponse<Map>> diseaseRisk(@RequestBody Map<String, Object> payload) {
        return forwardToAi("/ml/disease/risk", payload, "ESTIMATED",
                "Weather-based disease RISK estimate — NOT a confirmed diagnosis.");
    }

    @PostMapping("/yield-prediction/detailed")
    public ResponseEntity<ApiResponse<Map>> detailedYield(@RequestBody Map<String, Object> payload) {
        return forwardToAi("/ml/yield-prediction", payload, "ESTIMATED",
                "Baseline yield and itemized INR profit estimate (±15% range). Not guaranteed.");
    }

    private ResponseEntity<ApiResponse<Map>> forwardToAi(
            String path, Map<String, Object> payload, String source, String notes
    ) {
        try {
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);
            ResponseEntity<Map> res = restTemplate.postForEntity(
                    aiServiceUrl + path, new HttpEntity<>(payload, headers), Map.class
            );
            return ResponseEntity.ok(ApiResponse.ok(res.getBody(), source, notes));
        } catch (RestClientException ex) {
            log.warn("AI service call {} failed: {}", path, ex.getMessage());
            return ResponseEntity.status(503).body(ApiResponse.fail(
                    "AgriVision AI service unavailable at " + aiServiceUrl + path
            ));
        }
    }
}
