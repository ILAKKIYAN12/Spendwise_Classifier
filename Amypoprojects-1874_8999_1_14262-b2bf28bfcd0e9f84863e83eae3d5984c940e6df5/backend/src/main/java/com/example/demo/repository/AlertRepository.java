package com.example.demo.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.example.demo.entity.Alert;

@Repository
public interface AlertRepository extends JpaRepository<Alert, Long> {

    List<Alert> findByUser_IdOrderByCreatedAtDesc(Long userId);

    // Needed by AlertService.getUnreadAlerts
    List<Alert> findByUser_IdAndIsReadFalse(Long userId);

    // Needed by AlertService.countUnreadAlerts
    long countByUser_IdAndIsReadFalse(Long userId);

}