package com.example.demo.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import com.example.demo.entity.Expense;

@Repository
public interface ExpenseRepository extends JpaRepository<Expense, Long> {

    List<Expense> findByUser_Id(Long userId);

    // Expense.category is a plain String field (NOT a relation), so the derived
    // method navigates "Category" directly, not "Category_Name".
    List<Expense> findByUser_IdAndCategory(Long userId, String category);

    // Sums expense amounts for a user + category, filtered by month (date stored
    // as a String, e.g. "2026-04-15", so we match on the "yyyy-MM" prefix).
    @Query("SELECT COALESCE(SUM(e.amount), 0) FROM Expense e "
            + "WHERE e.user.id = :userId AND e.category = :category AND e.date LIKE CONCAT(:monthYear, '%')")
    Double sumByUser_IdAndCategoryAndMonth(@Param("userId") Long userId,
                                            @Param("category") String category,
                                            @Param("monthYear") String monthYear);

}