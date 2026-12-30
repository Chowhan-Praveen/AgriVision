package com.agrisense.controller;

import com.agrisense.dto.ApiResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.client.RestClientException;
import org.springframework.web.client.RestTemplate;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

/**
 * Transportation-aware Telangana mandi comparison and net return ranking.
 *
 * Uses OSRM public routing for road distances when reachable (falls back to explicit
 * ESTIMATED_ROAD_FACTOR = Haversine * 1.28, never presenting straight-line distance as road distance).
 *
 * Mandi prices are clearly flagged DEMO_MANDI_REFERENCE until DATA_GOV_IN_API_KEY
 * is configured for live Agmarknet / e-NAM ingestion.
 */
@RestController
@RequestMapping("/api/markets")
@RequiredArgsConstructor
@Slf4j
public class MarketComparisonController {

    private final RestTemplate restTemplate;

    private record Mandi(String id, String name, String district, String type, double lat, double lon, Map<String, Double> modalPricesQtl) {}

    private static final List<Mandi> TELANGANA_MANDIS = List.of(
            new Mandi("wgl-enumamula", "Enumamula Agricultural Market", "Warangal", "APMC / e-NAM", 17.9922, 79.6226,
                    Map.of("Paddy", 2320.0, "Cotton", 7150.0, "Maize", 2140.0, "Chili", 12100.0, "Tomato", 1180.0, "Red Gram", 7350.0)),
            new Mandi("jgn", "Jangaon Market Yard", "Jangaon", "APMC", 17.7219, 79.1525,
                    Map.of("Paddy", 2290.0, "Cotton", 7080.0, "Maize", 2120.0, "Chili", 11650.0, "Tomato", 1150.0, "Red Gram", 7280.0)),
            new Mandi("knr", "Karimnagar APMC Yard", "Karimnagar", "APMC / e-NAM", 18.4386, 79.1288,
                    Map.of("Paddy", 2350.0, "Cotton", 7220.0, "Maize", 2190.0, "Chili", 11800.0, "Tomato", 1210.0, "Red Gram", 7400.0)),
            new Mandi("srpt", "Suryapet Market Committee", "Suryapet", "APMC / e-NAM", 17.1415, 79.6236,
                    Map.of("Paddy", 2310.0, "Cotton", 7120.0, "Maize", 2130.0, "Chili", 12350.0, "Tomato", 1240.0, "Red Gram", 7420.0)),
            new Mandi("mrgl", "Miryalaguda Market Yard", "Nalgonda", "APMC / e-NAM", 16.8726, 79.5665,
                    Map.of("Paddy", 2380.0, "Cotton", 7190.0, "Maize", 2160.0, "Chili", 12000.0, "Tomato", 1200.0, "Red Gram", 7390.0)),
            new Mandi("kmm", "Khammam Agricultural Market", "Khammam", "APMC / e-NAM", 17.2473, 80.1514,
                    Map.of("Paddy", 2340.0, "Cotton", 7260.0, "Maize", 2170.0, "Chili", 12850.0, "Tomato", 1260.0, "Red Gram", 7450.0)),
            new Mandi("nlg", "Nalgonda Market Yard", "Nalgonda", "APMC", 17.0575, 79.2684,
                    Map.of("Paddy", 2300.0, "Cotton", 7110.0, "Maize", 2100.0, "Chili", 11750.0, "Tomato", 1220.0, "Red Gram", 7480.0)),
            new Mandi("hyd-bwp", "Bowenpally Market Yard", "Hyderabad", "APMC / e-NAM", 17.4682, 78.4774,
                    Map.of("Paddy", 2420.0, "Cotton", 7350.0, "Maize", 2260.0, "Chili", 13100.0, "Tomato", 1420.0, "Red Gram", 7650.0))
    );

    @GetMapping
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> listMarkets() {
        List<Map<String, Object>> out = TELANGANA_MANDIS.stream().map(m -> {
            Map<String, Object> row = new LinkedHashMap<>();
            row.put("id", m.id());
            row.put("name", m.name());
            row.put("district", m.district());
            row.put("type", m.type());
            row.put("lat", m.lat());
            row.put("lon", m.lon());
            row.put("modalPricesQtl", m.modalPricesQtl());
            return row;
        }).toList();
        return ResponseEntity.ok(ApiResponse.ok(out, "DEMO",
                "Telangana APMC/e-NAM directory with indicative reference prices. Configure DATA_GOV_IN_API_KEY for live Agmarknet feeds."));
    }

    @PostMapping("/compare")
    public ResponseEntity<ApiResponse<Map<String, Object>>> compare(@RequestBody Map<String, Object> req) {
        String crop = str(req.get("crop"), "Paddy");
        double quantityQtl = Math.max(0.1, dbl(req.get("quantityQtl"), 50.0));
        double originLat = dbl(req.get("originLat"), 17.9689);
        double originLon = dbl(req.get("originLon"), 79.5941);
        double maxDistanceKm = Math.max(5.0, dbl(req.get("maxDistanceKm"), 200.0));
        double costPerKm = Math.max(0.0, dbl(req.get("costPerKm"), 28.0));
        double loadingOtherCost = Math.max(0.0, dbl(req.get("loadingOtherCost"), 1500.0));
        String vehicleType = str(req.get("vehicleType"), "Mini Truck");
        boolean roundTrip = Boolean.parseBoolean(String.valueOf(req.getOrDefault("roundTrip", "false")));

        List<Map<String, Object>> ranked = new ArrayList<>();
        List<Map<String, Object>> excluded = new ArrayList<>();

        for (Mandi m : TELANGANA_MANDIS) {
            Double modal = findPrice(m.modalPricesQtl(), crop);
            if (modal == null) continue;

            double straightKm = haversineKm(originLat, originLon, m.lat(), m.lon());
            RouteDistance rd = getRoadDistanceKm(originLat, originLon, m.lat(), m.lon(), straightKm);
            double billableKm = roundTrip ? rd.km() * 2.0 : rd.km();

            if (rd.km() > maxDistanceKm) {
                excluded.add(Map.of(
                        "market", m.name(),
                        "district", m.district(),
                        "roadDistanceKm", round2(rd.km()),
                        "reason", "Exceeds max distance limit (" + round2(maxDistanceKm) + " km)"
                ));
                continue;
            }

            double minPrice = Math.round(modal * 0.94);
            double maxPrice = Math.round(modal * 1.06);
            double grossRevenue = Math.round(modal * quantityQtl);
            double transportCost = Math.round(billableKm * costPerKm);
            double totalExpense = transportCost + Math.round(loadingOtherCost);
            double netReturn = grossRevenue - totalExpense;

            Map<String, Object> row = new LinkedHashMap<>();
            row.put("marketId", m.id());
            row.put("marketName", m.name());
            row.put("district", m.district());
            row.put("marketType", m.type());
            row.put("lat", m.lat());
            row.put("lon", m.lon());
            row.put("straightLineKm", round2(straightKm));
            row.put("roadDistanceKm", round2(rd.km()));
            row.put("distanceSource", rd.source());
            row.put("modalPricePerQtl", modal);
            row.put("minPricePerQtl", minPrice);
            row.put("maxPricePerQtl", maxPrice);
            row.put("grossRevenueInr", grossRevenue);
            row.put("transportCostInr", transportCost);
            row.put("loadingOtherCostInr", Math.round(loadingOtherCost));
            row.put("totalExpenseInr", totalExpense);
            row.put("netReturnInr", netReturn);
            row.put("dataSource", "DEMO_MANDI_REFERENCE");
            ranked.add(row);
        }

        ranked.sort(Comparator.comparingDouble((Map<String, Object> m) -> dbl(m.get("netReturnInr"), 0.0)).reversed());

        Map<String, Object> response = new LinkedHashMap<>();
        response.put("crop", crop);
        response.put("quantityQtl", quantityQtl);
        response.put("vehicleType", vehicleType);
        response.put("costPerKm", costPerKm);
        response.put("roundTrip", roundTrip);
        response.put("maxDistanceKm", maxDistanceKm);
        response.put("recommendedMarket", ranked.isEmpty() ? null : ranked.get(0));
        response.put("comparisons", ranked);
        response.put("excludedMarkets", excluded);
        response.put("formula", "Net Selling Revenue = (Modal Price × Quantity) - Transportation Cost - Loading & Other Costs");
        response.put("disclaimer", "Reference mandi prices are DEMO values. Verify live Agmarknet/e-NAM rates before dispatch.");

        return ResponseEntity.ok(ApiResponse.ok(response, "DEMO",
                "Net-return ranking using OSRM road routing when available (or explicit Haversine×1.28 fallback)."));
    }

    private record RouteDistance(double km, String source) {}

    private RouteDistance getRoadDistanceKm(double lat1, double lon1, double lat2, double lon2, double straightKm) {
        if (straightKm < 0.2) {
            return new RouteDistance(0.0, "LOCAL_ORIGIN");
        }
        String url = String.format(
                "https://router.project-osrm.org/route/v1/driving/%.4f,%.4f;%.4f,%.4f?overview=false",
                lon1, lat1, lon2, lat2
        );
        try {
            Map<?, ?> res = restTemplate.getForObject(url, Map.class);
            if (res != null && res.get("routes") instanceof List<?> routes && !routes.isEmpty()
                    && routes.get(0) instanceof Map<?, ?> r0 && r0.get("distance") != null) {
                double meters = Double.parseDouble(String.valueOf(r0.get("distance")));
                return new RouteDistance(meters / 1000.0, "OSRM_ROAD_ROUTE");
            }
        } catch (RestClientException ex) {
            log.debug("OSRM unavailable, using estimated road factor: {}", ex.getMessage());
        }
        return new RouteDistance(straightKm * 1.28, "ESTIMATED_ROAD_FACTOR");
    }

    private Double findPrice(Map<String, Double> map, String crop) {
        for (Map.Entry<String, Double> e : map.entrySet()) {
            if (e.getKey().equalsIgnoreCase(crop.trim()) || crop.toLowerCase().contains(e.getKey().toLowerCase())) {
                return e.getValue();
            }
        }
        return map.get("Paddy");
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

    private static double round2(double v) {
        return Math.round(v * 100.0) / 100.0;
    }

    private static double dbl(Object o, double def) {
        if (o == null || String.valueOf(o).isBlank()) return def;
        try {
            return Double.parseDouble(String.valueOf(o));
        } catch (NumberFormatException e) {
            return def;
        }
    }

    private static String str(Object o, String def) {
        return (o == null || String.valueOf(o).isBlank()) ? def : String.valueOf(o).trim();
    }
}
