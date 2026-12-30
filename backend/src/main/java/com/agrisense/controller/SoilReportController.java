package com.agrisense.controller;

import com.agrisense.dto.ApiResponse;
import com.agrisense.dto.SoilReportDto;
import com.agrisense.entity.Field;
import com.agrisense.entity.SoilReport;
import com.agrisense.repository.FieldRepository;
import com.agrisense.repository.SoilReportRepository;
import com.agrisense.service.FieldService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/fields/{fieldId}/soil-reports")
@RequiredArgsConstructor
public class SoilReportController {

    private final SoilReportRepository soilReportRepository;
    private final FieldService fieldService;
    private final FieldRepository fieldRepository;

    @GetMapping
    @Transactional(readOnly = true)
    public ResponseEntity<ApiResponse<List<SoilReportDto>>> list(@PathVariable Long fieldId) {
        fieldService.getOwnedField(fieldId);
        List<SoilReportDto> reports = soilReportRepository
                .findByFieldIdOrderByReportDateDescCreatedAtDesc(fieldId)
                .stream()
                .map(this::toDto)
                .toList();
        return ResponseEntity.ok(ApiResponse.ok(reports));
    }

    @PostMapping
    @Transactional
    public ResponseEntity<ApiResponse<SoilReportDto>> create(
            @PathVariable Long fieldId,
            @RequestBody SoilReportDto dto
    ) {
        Field field = fieldService.getOwnedField(fieldId);
        SoilReport report = SoilReport.builder()
                .field(field)
                .reportDate(dto.getReportDate() != null ? dto.getReportDate() : LocalDate.now())
                .soilType(dto.getSoilType())
                .soilPh(dto.getSoilPh())
                .nitrogenKgHa(dto.getNitrogenKgHa())
                .phosphorusKgHa(dto.getPhosphorusKgHa())
                .potassiumKgHa(dto.getPotassiumKgHa())
                .organicCarbonPct(dto.getOrganicCarbonPct())
                .fileUrl(dto.getFileUrl())
                .source(dto.getSource() != null && !dto.getSource().isBlank() ? dto.getSource() : "FARMER_ENTERED")
                .notes(dto.getNotes())
                .build();
        report = soilReportRepository.save(report);

        // Keep field's latest soil snapshot in sync when values are supplied
        if (dto.getSoilType() != null) field.setSoilType(dto.getSoilType());
        if (dto.getSoilPh() != null) field.setSoilPh(dto.getSoilPh());
        if (dto.getNitrogenKgHa() != null) field.setNitrogenKgHa(dto.getNitrogenKgHa());
        if (dto.getPhosphorusKgHa() != null) field.setPhosphorusKgHa(dto.getPhosphorusKgHa());
        if (dto.getPotassiumKgHa() != null) field.setPotassiumKgHa(dto.getPotassiumKgHa());
        fieldRepository.save(field);

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Soil report recorded", toDto(report)));
    }

    private SoilReportDto toDto(SoilReport r) {
        return SoilReportDto.builder()
                .id(r.getId())
                .fieldId(r.getField().getId())
                .reportDate(r.getReportDate())
                .soilType(r.getSoilType())
                .soilPh(r.getSoilPh())
                .nitrogenKgHa(r.getNitrogenKgHa())
                .phosphorusKgHa(r.getPhosphorusKgHa())
                .potassiumKgHa(r.getPotassiumKgHa())
                .organicCarbonPct(r.getOrganicCarbonPct())
                .fileUrl(r.getFileUrl())
                .source(r.getSource())
                .notes(r.getNotes())
                .build();
    }
}
