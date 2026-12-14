package com.example.demo.service;

import java.util.List;
import java.util.Optional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.example.demo.dto.BudgetDTO;
import com.example.demo.entity.Budget;
import com.example.demo.entity.Category;
import com.example.demo.entity.User;
import com.example.demo.repository.BudgetRepository;
import com.example.demo.repository.CategoryRepository;
import com.example.demo.repository.UserRepository;

@Service
public class BudgetService {

    @Autowired
    private BudgetRepository budgetRepository;

    @Autowired
    private CategoryRepository categoryRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private AlertService alertService;

    public BudgetService() {
    }

    public BudgetService(BudgetRepository budgetRepository, CategoryRepository categoryRepository,
                          UserRepository userRepository, AlertService alertService) {
        this.budgetRepository = budgetRepository;
        this.categoryRepository = categoryRepository;
        this.userRepository = userRepository;
        this.alertService = alertService;
    }

    public List<Budget> getBudgetsByUser(Long userId) {
        return budgetRepository.findByUser_Id(userId);
    }

    public List<Budget> getBudgetsByUserAndMonth(Long userId, String monthYear) {
        return budgetRepository.findByUser_IdAndMonthYear(userId, monthYear);
    }

    public Budget getBudgetById(Long id) {
        return budgetRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Budget with ID " + id + " not found."));
    }

    // Resolves the owning user from the authenticated principal's email (JWT
    // subject), since BudgetDTO has no userId field per the SRS. Fixes the
    // previous bug where budgets were saved with user = null, which violated
    // the tbl_budgets.user_id NOT NULL constraint.
    public Budget createBudget(BudgetDTO dto, String userEmail) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new RuntimeException("User with email " + userEmail + " not found."));

        Category category = categoryRepository.findByName(dto.getCategory())
                .orElseThrow(() -> new RuntimeException("Category '" + dto.getCategory() + "' not found."));

        Budget budget = new Budget();
        budget.setUser(user);
        budget.setCategory(category);
        budget.setMonthlyLimit(dto.getMonthlyLimit());
        budget.setAlertThreshold(dto.getAlertThreshold());
        budget.setMonthYear(dto.getMonthYear());
        budget.setSpentAmount(0.0);
        return budgetRepository.save(budget);
    }

    public Budget updateBudget(Long id, BudgetDTO dto) {
        Budget budget = getBudgetById(id);
        Category category = categoryRepository.findByName(dto.getCategory())
                .orElseThrow(() -> new RuntimeException("Category '" + dto.getCategory() + "' not found."));
        budget.setCategory(category);
        budget.setMonthlyLimit(dto.getMonthlyLimit());
        budget.setAlertThreshold(dto.getAlertThreshold());
        budget.setMonthYear(dto.getMonthYear());
        return budgetRepository.save(budget);
    }

    public void deleteBudget(Long id) {
        Budget budget = getBudgetById(id);
        budgetRepository.delete(budget);
    }

    // Persists the new spent total for a user/category/month and triggers a
    // THRESHOLD_REACHED alert if the new total crosses the budget's alertThreshold.
    public void updateSpentAmount(Long userId, String category, String monthYear, Double newTotal) {
        Optional<Budget> budgetOpt = budgetRepository.findByUser_IdAndCategory_NameAndMonthYear(userId, category, monthYear);
        if (budgetOpt.isEmpty()) {
            return;
        }

        Budget budget = budgetOpt.get();
        budget.setSpentAmount(newTotal);
        budgetRepository.save(budget);

        if (budget.getMonthlyLimit() != null && budget.getMonthlyLimit() > 0) {
            double percentUsed = (newTotal / budget.getMonthlyLimit()) * 100;
            if (budget.getAlertThreshold() != null && percentUsed >= budget.getAlertThreshold()) {
                alertService.triggerBudgetAlert(userId, category, percentUsed);
            }
        }
    }
}