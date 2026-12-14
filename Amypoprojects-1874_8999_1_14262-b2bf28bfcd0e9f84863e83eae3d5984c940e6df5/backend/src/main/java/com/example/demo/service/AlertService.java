package com.example.demo.service;

import java.time.LocalDateTime;
import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.example.demo.dto.AlertDTO;
import com.example.demo.entity.Alert;
import com.example.demo.entity.User;
import com.example.demo.repository.AlertRepository;
import com.example.demo.repository.UserRepository;

@Service
public class AlertService {

    @Autowired
    private AlertRepository alertRepository;

    @Autowired
    private UserRepository userRepository;

    public AlertService() {
    }

    public AlertService(AlertRepository alertRepository, UserRepository userRepository) {
        this.alertRepository = alertRepository;
        this.userRepository = userRepository;
    }

    public List<Alert> getAlertsByUser(Long userId) {
        return alertRepository.findByUser_IdOrderByCreatedAtDesc(userId);
    }

    public List<Alert> getUnreadAlerts(Long userId) {
        return alertRepository.findByUser_IdAndIsReadFalse(userId);
    }

    public Long countUnreadAlerts(Long userId) {
        return alertRepository.countByUser_IdAndIsReadFalse(userId);
    }

    public Alert createAlert(AlertDTO dto) {
        User user = userRepository.findById(dto.getUserId())
                .orElseThrow(() -> new RuntimeException("User with ID " + dto.getUserId() + " not found."));

        Alert alert = new Alert();
        alert.setUser(user);
        alert.setType(dto.getType());
        alert.setMessage(dto.getMessage());
        alert.setCategory(dto.getCategory());
        alert.setIsRead(false);
        alert.setCreatedAt(LocalDateTime.now());
        return alertRepository.save(alert);
    }

    public Alert markAsRead(Long id) {
        Alert alert = alertRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Alert with ID " + id + " not found."));
        alert.setIsRead(true);
        return alertRepository.save(alert);
    }

    public void markAllAsRead(Long userId) {
        List<Alert> unread = alertRepository.findByUser_IdAndIsReadFalse(userId);
        for (Alert alert : unread) {
            alert.setIsRead(true);
        }
        alertRepository.saveAll(unread);
    }

    public void deleteAlert(Long id) {
        Alert alert = alertRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Alert with ID " + id + " not found."));
        alertRepository.delete(alert);
    }

    // Generates a THRESHOLD_REACHED alert when a budget's spend crosses its alertThreshold.
    public void triggerBudgetAlert(Long userId, String category, Double percentUsed) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User with ID " + userId + " not found."));

        Alert alert = new Alert();
        alert.setUser(user);
        alert.setType("THRESHOLD_REACHED");
        alert.setMessage("You have used " + Math.round(percentUsed) + "% of your " + category + " budget.");
        alert.setCategory(category);
        alert.setIsRead(false);
        alert.setCreatedAt(LocalDateTime.now());
        alertRepository.save(alert);
    }
}