package com.agrisense.controller;

import com.agrisense.dto.ApiResponse;
import com.agrisense.entity.CropClassification;
import com.agrisense.entity.HistoricalCropData;
import com.agrisense.repository.CropClassificationRepository;
import com.agrisense.repository.HistoricalCropDataRepository;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.TreeMap;

@RestController
@RequestMapping("/api/crop-mapping")
@RequiredArgsConstructor
public class CropMappingController {

    private final HistoricalCropDataRepository historicalRepo;
    private final CropClassificationRepository classificationRepo;
    private final ObjectMapper objectMapper;

    @GetMapping("/regions")
    public ResponseEntity<ApiResponse<Map<String, Object>>> regions() {
        Map<String, Object> payload = new LinkedHashMap<>();
        payload.put("state", "Telangana");
        payload.put("districts", List.of(
                Map.of("name", "Warangal", "mandals", List.of("Hanamkonda", "Hasanparthy", "Wardhannapet"), "lat", 17.9689, "lon", 79.5941),
                Map.of("name", "Nalgonda", "mandals", List.of("Miryalaguda", "Devarakonda", "Suryapet"), "lat", 17.0575, "lon", 79.2684),
                Map.of("name", "Karimnagar", "mandals", List.of("Huzurabad", "Jammikunta", "Manakondur"), "lat", 18.4386, "lon", 79.1288),
                Map.of("name", "Khammam", "mandals", List.of("Sathupalli", "Madhira", "Wyra"), "lat", 17.2473, "lon", 80.1514)
        ));
        payload.put("years", List.of(2021, 2022, 2023, 2024, 2025));
        payload.put("seasons", List.of("Kharif", "Rabi"));
        return ResponseEntity.ok(ApiResponse.ok(payload, "DEMO", "Telangana pilot regions"));
    }

    @GetMapping("/historical")
    public ResponseEntity<ApiResponse<List<HistoricalCropData>>> historical(
            @RequestParam(defaultValue = "Warangal") String district,
            @RequestParam(defaultValue = "2025") Integer year,
            @RequestParam(defaultValue = "Kharif") String season
    ) {
        List<HistoricalCropData> rows = historicalRepo
                .findByDistrictIgnoreCaseAndCropYearAndSeasonIgnoreCase(district, year, season);
        return ResponseEntity.ok(ApiResponse.ok(
                rows,
                "DEMO",
                "Demonstration historical crop dataset for Telangana pilot districts — replace with verified DES/Telangana Agriculture data for production."
        ));
    }

    @GetMapping("/historical/compare")
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> compare(
            @RequestParam(defaultValue = "Warangal") String district,
            @RequestParam(defaultValue = "Kharif") String season
    ) {
        List<HistoricalCropData> rows = historicalRepo
                .findByDistrictIgnoreCaseAndSeasonIgnoreCaseOrderByCropYearAsc(district, season);
        Map<Integer, Map<String, Object>> byYear = new TreeMap<>();
        for (HistoricalCropData r : rows) {
            Map<String, Object> point = byYear.computeIfAbsent(r.getCropYear(), y -> {
                Map<String, Object> m = new LinkedHashMap<>();
                m.put("year", y);
                return m;
            });
            point.put(r.getCropName(), r.getAreaHectares());
        }
        return ResponseEntity.ok(ApiResponse.ok(
                new ArrayList<>(byYear.values()),
                "DEMO",
                "5-year area comparison (hectares) — DEMO dataset"
        ));
    }

    @GetMapping("/current")
    public ResponseEntity<ApiResponse<Map<String, Object>>> currentGeoJson(
            @RequestParam(defaultValue = "Warangal") String district,
            @RequestParam(defaultValue = "2025") Integer year,
            @RequestParam(defaultValue = "Kharif") String season
    ) {
        List<CropClassification> items = classificationRepo
                .findByDistrictIgnoreCaseAndCropYearAndSeasonIgnoreCase(district, year, season);
        List<Map<String, Object>> features = new ArrayList<>();
        for (CropClassification c : items) {
            Map<String, Object> geometry;
            try {
                geometry = objectMapper.readValue(c.getPolygonGeoJson(), Map.class);
            } catch (Exception e) {
                continue;
            }
            Map<String, Object> props = new LinkedHashMap<>();
            props.put("id", c.getId());
            props.put("district", c.getDistrict());
            props.put("mandal", c.getMandal());
            props.put("predictedCrop", c.getPredictedCrop());
            props.put("areaHectares", c.getAreaHectares());
            props.put("confidence", c.getConfidence());
            props.put("observedDate", c.getObservedDate() != null ? c.getObservedDate().toString() : null);
            props.put("season", c.getSeason());
            props.put("year", c.getCropYear());
            props.put("modelVersion", c.getModelVersion());
            props.put("dataSource", c.getDataSource());

            features.add(Map.of(
                    "type", "Feature",
                    "geometry", geometry,
                    "properties", props
            ));
        }
        Map<String, Object> fc = Map.of(
                "type", "FeatureCollection",
                "features", features
        );
        return ResponseEntity.ok(ApiResponse.ok(
                fc,
                "DEMO",
                "Placeholder classification polygons until Sentinel-2 L2A ground-truth model training is executed."
        ));
    }

    @GetMapping("/nearby")
    public ResponseEntity<ApiResponse<Map<String, Object>>> nearby(
            @RequestParam(defaultValue = "17.9689") double lat,
            @RequestParam(defaultValue = "79.5941") double lon,
            @RequestParam(defaultValue = "10") double radiusKm,
            @RequestParam(defaultValue = "Kharif") String season
    ) {
        double clampedRadius = Math.max(1.0, Math.min(radiusKm, 50.0));
        List<CropClassification> all = classificationRepo.findBySeasonIgnoreCase(season);
        List<Map<String, Object>> matched = new ArrayList<>();
        Map<String, Double> areaByCrop = new LinkedHashMap<>();
        double totalArea = 0.0;

        for (CropClassification c : all) {
            if (c.getCentroidLat() == null || c.getCentroidLon() == null) continue;
            double distKm = haversineKm(lat, lon, c.getCentroidLat(), c.getCentroidLon());
            if (distKm <= clampedRadius) {
                matched.add(Map.of(
                        "crop", c.getPredictedCrop(),
                        "district", c.getDistrict(),
                        "areaHectares", c.getAreaHectares(),
                        "confidence", c.getConfidence(),
                        "distanceKm", Math.round(distKm * 100.0) / 100.0,
                        "lat", c.getCentroidLat(),
                        "lon", c.getCentroidLon()
                ));
                areaByCrop.merge(c.getPredictedCrop(), c.getAreaHectares(), Double::sum);
                totalArea += c.getAreaHectares();
            }
        }

        List<Map<String, Object>> distribution = new ArrayList<>();
        for (Map.Entry<String, Double> e : areaByCrop.entrySet()) {
            double pct = totalArea > 0 ? Math.round((e.getValue() / totalArea) * 1000.0) / 10.0 : 0.0;
            distribution.add(Map.of("crop", e.getKey(), "areaHectares", e.getValue(), "percentage", pct));
        }

        Map<String, Object> result = new LinkedHashMap<>();
        result.put("centerLat", lat);
        result.put("centerLon", lon);
        result.put("radiusKm", clampedRadius);
        result.put("season", season);
        result.put("totalAreaHectares", totalArea);
        result.put("distribution", distribution);
        result.put("parcels", matched);

        return ResponseEntity.ok(ApiResponse.ok(
                result,
                "DEMO",
                "Uses Haversine filtering on H2 dev profile; PostGIS ST_DWithin spatial index is configured in V3 migration for PostgreSQL."
        ));
    }

    private static double haversineKm(double lat1, double lon1, double lat2, double lon2) {
        double r = 6371.0;
        double dLat = Math.toRadians(lat2 - lat1);
        double dLon = Math.toRadians(lon2 - lon1);
        double a = Math.sin(dLat / 2) * Math.sin(dLat / 2)
                + Math.cos(Math.toRadians(lat1)) * Math.cos(Math.toRadians(lat2))
                * Math.sin(dLon / 2) * Math.sin(dLon / 2);
        return 2 * r * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    }
}
