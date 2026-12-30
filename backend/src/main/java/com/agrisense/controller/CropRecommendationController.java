package com.agrisense.controller;

import com.agrisense.dto.ApiResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.client.RestClientException;
import org.springframework.web.client.RestTemplate;

import java.util.Map;

@RestController
@RequestMapping("/api/recommendations")
@RequiredArgsConstructor
@Slf4j
public class CropRecommendationController {

    private final RestTemplate restTemplate;

    @Value("${agrisense.ai-service-url:http://localhost:8000}")
    private String aiServiceUrl;

    @PostMapping("/crops")
    public ResponseEntity<ApiResponse<Map>> recommendCrops(@RequestBody Map<String, Object> request) {
        try {
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);
            HttpEntity<Map<String, Object>> entity = new HttpEntity<>(request, headers);
            ResponseEntity<Map> res = restTemplate.postForEntity(
                    aiServiceUrl + "/ml/crop-recommendation",
                    entity,
                    Map.class
            );
            return ResponseEntity.ok(ApiResponse.ok(
                    res.getBody(),
                    "MODEL_INFERENCE",
                    "Multi-stage agronomic constraint filter + suitability scoring + profit estimation from AgriVision AI service."
            ));
        } catch (RestClientException ex) {
            log.warn("AI service unavailable for crop recommendation: {}", ex.getMessage());
            return ResponseEntity.status(503).body(ApiResponse.fail(
                    "AgriVision AI recommendation service is currently unavailable. Please ensure FastAPI is running on port 8000."
            ));
        }
    }
}
