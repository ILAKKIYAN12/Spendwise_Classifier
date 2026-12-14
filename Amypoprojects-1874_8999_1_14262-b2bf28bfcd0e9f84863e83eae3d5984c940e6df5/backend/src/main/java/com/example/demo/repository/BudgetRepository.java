package com.example.demo.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.example.demo.entity.Budget;

@Repository
public interface BudgetRepository extends JpaRepository<Budget, Long> {

    // Budget.category is a @ManyToOne -> Category, so "Category_Name" navigates
    // into the related Category entity's "name" field.
    Optional<Budget> findByUser_IdAndCategory_NameAndMonthYear(Long userId, String category, String monthYear);

    // Needed by BudgetService.getBudgetsByUser
    List<Budget> findByUser_Id(Long userId);

    // Needed by BudgetService.getBudgetsByUserAndMonth
    List<Budget> findByUser_IdAndMonthYear(Long userId, String monthYear);

}