package com.agrisense.controller;

import com.agrisense.dto.ApiResponse;
import com.agrisense.dto.ProfileDto;
import com.agrisense.entity.User;
import com.agrisense.repository.UserRepository;
import com.agrisense.service.CurrentUserService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/profile")
@RequiredArgsConstructor
public class ProfileController {

    private final CurrentUserService currentUserService;
    private final UserRepository userRepository;

    @GetMapping
    public ResponseEntity<ApiResponse<ProfileDto>> getProfile() {
        return ResponseEntity.ok(ApiResponse.ok(toDto(currentUserService.getCurrentUser())));
    }

    @PutMapping
    public ResponseEntity<ApiResponse<ProfileDto>> updateProfile(@Valid @RequestBody ProfileDto dto) {
        User user = currentUserService.getCurrentUser();
        user.setFullName(dto.getFullName().trim());
        user.setPhone(dto.getPhone());
        user.setState(dto.getState());
        user.setDistrict(dto.getDistrict());
        user.setMandal(dto.getMandal());
        user.setVillage(dto.getVillage());
        user.setLocation(composeLocation(dto.getLocation(), dto.getVillage(), dto.getMandal(), dto.getDistrict(), dto.getState()));
        if (dto.getPreferredLanguage() != null && !dto.getPreferredLanguage().isBlank()) {
            String lang = dto.getPreferredLanguage().toLowerCase();
            user.setPreferredLanguage(lang.equals("te") ? "te" : "en");
        }
        return ResponseEntity.ok(ApiResponse.ok("Profile updated", toDto(userRepository.save(user))));
    }

    private String composeLocation(String explicit, String village, String mandal, String district, String state) {
        if (explicit != null && !explicit.isBlank()) {
            return explicit.trim();
        }
        StringBuilder sb = new StringBuilder();
        for (String part : new String[]{village, mandal, district, state}) {
            if (part != null && !part.isBlank()) {
                if (!sb.isEmpty()) sb.append(", ");
                sb.append(part.trim());
            }
        }
        return sb.isEmpty() ? null : sb.toString();
    }

    private ProfileDto toDto(User u) {
        return ProfileDto.builder()
                .id(u.getId())
                .email(u.getEmail())
                .fullName(u.getFullName())
                .phone(u.getPhone())
                .location(u.getLocation())
                .state(u.getState())
                .district(u.getDistrict())
                .mandal(u.getMandal())
                .village(u.getVillage())
                .preferredLanguage(u.getPreferredLanguage() != null ? u.getPreferredLanguage() : "en")
                .role(u.getRole().name())
                .build();
    }
}
