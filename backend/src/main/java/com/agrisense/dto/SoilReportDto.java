package com.agrisense.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SoilReportDto {
    private Long id;
    private Long fieldId;
    private LocalDate reportDate;
    private String soilType;
    private Double soilPh;
    private Double nitrogenKgHa;
    private Double phosphorusKgHa;
    private Double potassiumKgHa;
    private Double organicCarbonPct;
    private String fileUrl;
    private String source;
    private String notes;
}
