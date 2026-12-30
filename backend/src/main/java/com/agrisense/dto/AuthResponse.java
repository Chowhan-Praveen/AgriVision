package com.agrisense.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AuthResponse {

    private String token;
    private String email;
    private String fullName;
    private String phone;
    private String location;
    private String state;
    private String district;
    private String mandal;
    private String village;
    private String preferredLanguage;
    private String role;
    private Long userId;
}
