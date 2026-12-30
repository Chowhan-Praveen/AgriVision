package com.agrisense.controller;

import com.agrisense.dto.ApiResponse;
import com.agrisense.entity.User;
import com.agrisense.service.CurrentUserService;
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

import java.util.LinkedHashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/assistant")
@RequiredArgsConstructor
@Slf4j
public class AssistantController {

    private final RestTemplate restTemplate;
    private final CurrentUserService currentUserService;

    @Value("${agrisense.ai-service-url:http://localhost:8000}")
    private String aiServiceUrl;

    @PostMapping("/chat")
    public ResponseEntity<ApiResponse<Map>> chat(@RequestBody Map<String, Object> req) {
        User user = currentUserService.getCurrentUser();
        Map<String, Object> context = new LinkedHashMap<>();
        context.put("location", user.getLocation() != null ? user.getLocation() : "Telangana, India");
        context.put("district", user.getDistrict());
        context.put("state", user.getState());

        Map<String, Object> payload = new LinkedHashMap<>();
        payload.put("message", req.get("message"));
        payload.put("language", req.getOrDefault("language", user.getPreferredLanguage() != null ? user.getPreferredLanguage() : "en"));
        payload.put("context", context);

        try {
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);
            ResponseEntity<Map> res = restTemplate.postForEntity(
                    aiServiceUrl + "/assistant/chat",
                    new HttpEntity<>(payload, headers),
                    Map.class
            );
            return ResponseEntity.ok(ApiResponse.ok(res.getBody(), "MODEL_INFERENCE",
                    "Grounded RAG agricultural assistant (EN/TE)"));
        } catch (RestClientException ex) {
            log.warn("AI assistant unavailable: {}", ex.getMessage());
            return ResponseEntity.status(503).body(ApiResponse.fail(
                    "AgriVision AI Assistant is temporarily unavailable. Ensure FastAPI is running on port 8000."
            ));
        }
    }
}
