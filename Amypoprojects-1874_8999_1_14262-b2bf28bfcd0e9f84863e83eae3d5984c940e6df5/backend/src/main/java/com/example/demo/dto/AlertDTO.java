package com.example.demo.dto;

public class AlertDTO {

    private Long userId;

    private String type;

    private String message;

    private String category;

    public AlertDTO() {
    }

    public AlertDTO(Long userId, String type, String message, String category) {
        this.userId = userId;
        this.type = type;
        this.message = message;
        this.category = category;
    }

    public Long getUserId() {
        return userId;
    }

    public void setUserId(Long userId) {
        this.userId = userId;
    }

    public String getType() {
        return type;
    }

    public void setType(String type) {
        this.type = type;
    }

    public String getMessage() {
        return message;
    }

    public void setMessage(String message) {
        this.message = message;
    }

    public String getCategory() {
        return category;
    }

    public void setCategory(String category) {
        this.category = category;
    }
}