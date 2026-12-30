package com.agrisense.config;

import com.agrisense.entity.CropClassification;
import com.agrisense.entity.HistoricalCropData;
import com.agrisense.repository.CropClassificationRepository;
import com.agrisense.repository.HistoricalCropDataRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

/**
 * Seeds clearly labeled DEMO historical & satellite placeholder records for Telangana pilot districts.
 * Replace with verified DES/Telangana Agriculture Department & Sentinel-2 outputs for production.
 */
@Component
@Order(20)
@RequiredArgsConstructor
@Slf4j
public class TelanganaCropDataSeeder implements CommandLineRunner {

    private final HistoricalCropDataRepository historicalRepo;
    private final CropClassificationRepository classificationRepo;

    @Override
    @Transactional
    public void run(String... args) {
        if (historicalRepo.count() > 0) {
            return;
        }
        log.info("Seeding DEMO Telangana crop mapping records (clearly marked DEMO_HISTORICAL / DEMO_SATELLITE_PLACEHOLDER)");

        record DistInfo(String name, String mandal, double lat, double lon, Map<String, Double> baseArea) {}
        List<DistInfo> districts = List.of(
                new DistInfo("Warangal", "Hanamkonda", 17.9689, 79.5941,
                        Map.of("Paddy", 42000.0, "Cotton", 35000.0, "Maize", 14000.0, "Chili", 9500.0, "Red Gram", 6200.0)),
                new DistInfo("Nalgonda", "Miryalaguda", 17.0575, 79.2684,
                        Map.of("Paddy", 51000.0, "Cotton", 39000.0, "Red Gram", 11000.0, "Maize", 8500.0, "Tomato", 3200.0)),
                new DistInfo("Karimnagar", "Huzurabad", 18.4386, 79.1288,
                        Map.of("Paddy", 48000.0, "Cotton", 28000.0, "Maize", 17500.0, "Chili", 5200.0, "Red Gram", 4800.0)),
                new DistInfo("Khammam", "Sathupalli", 17.2473, 80.1514,
                        Map.of("Paddy", 36000.0, "Cotton", 31000.0, "Chili", 16500.0, "Maize", 10200.0, "Tomato", 4100.0))
        );

        Map<String, Double> baseYield = Map.of(
                "Paddy", 2.4, "Cotton", 0.85, "Maize", 2.6, "Chili", 1.9, "Red Gram", 0.65, "Tomato", 9.5
        );

        int[] years = {2021, 2022, 2023, 2024, 2025};
        for (DistInfo d : districts) {
            for (int yIdx = 0; yIdx < years.length; yIdx++) {
                int year = years[yIdx];
                for (String season : List.of("Kharif", "Rabi")) {
                    double seasonScale = season.equals("Kharif") ? 1.0 : 0.62;
                    double trend = 1.0 + (yIdx - 2) * 0.035;
                    int cIdx = 0;
                    for (Map.Entry<String, Double> entry : d.baseArea().entrySet()) {
                        String crop = entry.getKey();
                        // Cotton is primarily Kharif in Telangana
                        if (season.equals("Rabi") && crop.equals("Cotton")) continue;
                        double cropShift = crop.equals("Paddy") ? (1.0 + yIdx * 0.02) : (crop.equals("Chili") ? (1.0 + yIdx * 0.03) : 1.0);
                        double areaHa = Math.round(entry.getValue() * seasonScale * trend * cropShift);
                        double ypa = Math.round(baseYield.getOrDefault(crop, 1.5) * (0.94 + yIdx * 0.02) * 100.0) / 100.0;
                        double prod = Math.round(areaHa * 2.471 * ypa * 0.4); // approx tonnes

                        historicalRepo.save(HistoricalCropData.builder()
                                .state("Telangana")
                                .district(d.name())
                                .mandal(d.mandal())
                                .cropYear(year)
                                .season(season)
                                .cropName(crop)
                                .areaHectares(areaHa)
                                .productionTonnes(prod)
                                .yieldPerAcre(ypa)
                                .latitude(d.lat() + (cIdx * 0.018 - 0.036))
                                .longitude(d.lon() + ((cIdx % 3) * 0.022 - 0.022))
                                .dataSource("DEMO_HISTORICAL")
                                .build());

                        // Seed 2025 placeholder satellite classification polygons
                        if (year == 2025) {
                            double lat = d.lat() + (cIdx * 0.024 - 0.048);
                            double lon = d.lon() + ((cIdx % 3) * 0.028 - 0.028);
                            double delta = 0.014;
                            String polygon = String.format(
                                    "{\"type\":\"Polygon\",\"coordinates\":[[[%.4f,%.4f],[%.4f,%.4f],[%.4f,%.4f],[%.4f,%.4f],[%.4f,%.4f]]]}",
                                    lon - delta, lat - delta,
                                    lon + delta, lat - delta,
                                    lon + delta, lat + delta,
                                    lon - delta, lat + delta,
                                    lon - delta, lat - delta
                            );
                            classificationRepo.save(CropClassification.builder()
                                    .district(d.name())
                                    .mandal(d.mandal())
                                    .cropYear(year)
                                    .season(season)
                                    .predictedCrop(crop)
                                    .areaHectares((double) Math.round(areaHa * 0.08))
                                    .confidence(Math.round((0.72 + (cIdx % 4) * 0.05) * 100.0) / 100.0)
                                    .observedDate(season.equals("Kharif") ? LocalDate.of(2025, 9, 15) : LocalDate.of(2025, 2, 10))
                                    .centroidLat(lat)
                                    .centroidLon(lon)
                                    .polygonGeoJson(polygon)
                                    .modelVersion("placeholder-v0")
                                    .dataSource("DEMO_SATELLITE_PLACEHOLDER")
                                    .build());
                        }
                        cIdx++;
                    }
                }
            }
        }
    }
}
