package com.agrisense.repository;

import com.agrisense.entity.SoilReport;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface SoilReportRepository extends JpaRepository<SoilReport, Long> {
    List<SoilReport> findByFieldIdOrderByReportDateDescCreatedAtDesc(Long fieldId);
}
