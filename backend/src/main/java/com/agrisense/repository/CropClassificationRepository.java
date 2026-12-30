package com.agrisense.repository;

import com.agrisense.entity.CropClassification;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface CropClassificationRepository extends JpaRepository<CropClassification, Long> {
    List<CropClassification> findByDistrictIgnoreCaseAndCropYearAndSeasonIgnoreCase(String district, Integer cropYear, String season);
    List<CropClassification> findBySeasonIgnoreCase(String season);
}
