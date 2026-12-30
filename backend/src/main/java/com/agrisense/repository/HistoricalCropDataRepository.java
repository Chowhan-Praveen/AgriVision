package com.agrisense.repository;

import com.agrisense.entity.HistoricalCropData;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface HistoricalCropDataRepository extends JpaRepository<HistoricalCropData, Long> {
    List<HistoricalCropData> findByDistrictIgnoreCaseAndSeasonIgnoreCaseOrderByCropYearAsc(String district, String season);
    List<HistoricalCropData> findByDistrictIgnoreCaseAndCropYearAndSeasonIgnoreCase(String district, Integer cropYear, String season);
    List<HistoricalCropData> findBySeasonIgnoreCase(String season);
}
