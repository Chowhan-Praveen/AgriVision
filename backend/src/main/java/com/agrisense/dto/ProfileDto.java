package com.agrisense.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ProfileDto {
    private Long id;
    private String email;
    @NotBlank
    private String fullName;
    private String phone;
    private String location;
    private String state;
    private String district;
    private String mandal;
    private String village;
    private String preferredLanguage;
    private String role;
}
