package com.foodbridge.backend.service;

import org.springframework.stereotype.Service;

import com.foodbridge.backend.dto.FoodRedistributedResponse;
import com.foodbridge.backend.dto.OrganizationImpactResponse;
import com.foodbridge.backend.dto.OverallImpactResponse;
import com.foodbridge.backend.dto.ReportResponse;
import com.foodbridge.backend.repository.ReportRepository;

@Service
public class ReportService {

    private final ReportRepository reportRepository;

    public ReportService(ReportRepository reportRepository) {
        this.reportRepository = reportRepository;
    }

    public ReportResponse getTotalDonations() {
        long total = reportRepository.countTotalDonations();
        return new ReportResponse(total);
    }
    public FoodRedistributedResponse getTotalFoodRedistributed() {
        Double total = reportRepository.getTotalFoodRedistributed();

        return new FoodRedistributedResponse(total);
    }
    public OrganizationImpactResponse getOrganizationImpact() {
        long total = reportRepository.countRecipientOrganizations();

        return new OrganizationImpactResponse(total);
    }
    public OverallImpactResponse getOverallImpact() {

        long donations = reportRepository.countTotalDonations();

        Double food = reportRepository.getTotalFoodRedistributed();

        long organizations = reportRepository.countRecipientOrganizations();

        return new OverallImpactResponse(donations, food, organizations);
    }
}
