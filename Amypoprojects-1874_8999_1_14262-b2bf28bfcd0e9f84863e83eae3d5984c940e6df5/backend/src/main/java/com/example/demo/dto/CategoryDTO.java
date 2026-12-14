package com.example.demo.dto;

import jakarta.validation.constraints.NotBlank;

public class CategoryDTO {

    @NotBlank
    private String name;

    private String description;

    private String iconCode;

    private String colorHex;

    public CategoryDTO() {
    }

    public CategoryDTO(String name, String description, String iconCode, String colorHex) {
        this.name = name;
        this.description = description;
        this.iconCode = iconCode;
        this.colorHex = colorHex;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public String getIconCode() {
        return iconCode;
    }

    public void setIconCode(String iconCode) {
        this.iconCode = iconCode;
    }

    public String getColorHex() {
        return colorHex;
    }

    public void setColorHex(String colorHex) {
        this.colorHex = colorHex;
    }
}