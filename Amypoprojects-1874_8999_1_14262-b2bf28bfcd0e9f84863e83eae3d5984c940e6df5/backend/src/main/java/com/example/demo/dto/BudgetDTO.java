package com.example.demo.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

public class BudgetDTO {

    @NotBlank
    private String category;

    @NotNull
    @Positive
    private Double monthlyLimit;

    private Integer alertThreshold;

    @NotBlank
    private String monthYear;

    public BudgetDTO() {
    }

    public BudgetDTO(String category, Double monthlyLimit, Integer alertThreshold, String monthYear) {
        this.category = category;
        this.monthlyLimit = monthlyLimit;
        this.alertThreshold = alertThreshold;
        this.monthYear = monthYear;
    }

    public String getCategory() {
        return category;
    }

    public void setCategory(String category) {
        this.category = category;
    }

    public Double getMonthlyLimit() {
        return monthlyLimit;
    }

    public void setMonthlyLimit(Double monthlyLimit) {
        this.monthlyLimit = monthlyLimit;
    }

    public Integer getAlertThreshold() {
        return alertThreshold;
    }

    public void setAlertThreshold(Integer alertThreshold) {
        this.alertThreshold = alertThreshold;
    }

    public String getMonthYear() {
        return monthYear;
    }

    public void setMonthYear(String monthYear) {
        this.monthYear = monthYear;
    }
}