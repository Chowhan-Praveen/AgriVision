package com.agrisense.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "historical_crop_data")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class HistoricalCropData extends BaseEntity {

    @Column(nullable = false)
    private String state;

    @Column(nullable = false)
    private String district;

    private String mandal;

    private String village;

    @Column(nullable = false)
    private Integer cropYear;

    @Column(nullable = false)
    private String season;

    @Column(nullable = false)
    private String cropName;

    @Column(nullable = false)
    private Double areaHectares;

    private Double productionTonnes;

    private Double yieldPerAcre;

    private Double latitude;

    private Double longitude;

    @Builder.Default
    @Column(length = 40, nullable = false)
    private String dataSource = "DEMO_HISTORICAL";
}
