package com.agrisense.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDate;

@Entity
@Table(name = "soil_reports")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class SoilReport extends BaseEntity {

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "field_id", nullable = false)
    private Field field;

    private LocalDate reportDate;

    private String soilType;

    private Double soilPh;

    private Double nitrogenKgHa;

    private Double phosphorusKgHa;

    private Double potassiumKgHa;

    private Double organicCarbonPct;

    @Column(length = 500)
    private String fileUrl;

    @Builder.Default
    @Column(length = 40)
    private String source = "UPLOADED";

    @Column(length = 1000)
    private String notes;
}
