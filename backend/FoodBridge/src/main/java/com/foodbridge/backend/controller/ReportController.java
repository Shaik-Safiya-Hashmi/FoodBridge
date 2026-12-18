package com.foodbridge.backend.controller;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.foodbridge.backend.dto.FoodRedistributedResponse;
import com.foodbridge.backend.dto.OrganizationImpactResponse;
import com.foodbridge.backend.dto.OverallImpactResponse;
import com.foodbridge.backend.dto.ReportResponse;
import com.foodbridge.backend.service.ReportService;

@RestController
@RequestMapping("/api/reports")
public class ReportController {

    private final ReportService reportService;

    public ReportController(ReportService reportService) {
        this.reportService = reportService;
    }

    @GetMapping("/donations")
    public ReportResponse getTotalDonations() {
        return reportService.getTotalDonations();
    }
    @GetMapping("/food-redistributed")
    public FoodRedistributedResponse getTotalFoodRedistributed() {
        return reportService.getTotalFoodRedistributed();
    }
    @GetMapping("/organizations")
    public OrganizationImpactResponse getOrganizationImpact() {
        return reportService.getOrganizationImpact();
    }
    @GetMapping("/impact")
    public OverallImpactResponse getOverallImpact() {
        return reportService.getOverallImpact();
    }
}
