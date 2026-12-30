package com.agrisense.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDate;

@Entity
@Table(name = "crop_classifications")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CropClassification extends BaseEntity {

    @Column(nullable = false)
    private String district;

    private String mandal;

    @Column(nullable = false)
    private Integer cropYear;

    @Column(nullable = false)
    private String season;

    @Column(nullable = false)
    private String predictedCrop;

    @Column(nullable = false)
    private Double areaHectares;

    @Column(nullable = false)
    private Double confidence;

    private LocalDate observedDate;

    private Double centroidLat;

    private Double centroidLon;

    @Column(length = 8000)
    private String polygonGeoJson;

    private String modelVersion;

    @Builder.Default
    @Column(length = 40, nullable = false)
    private String dataSource = "DEMO_SATELLITE_PLACEHOLDER";
}
