package com.example.demo.service;

import java.util.List;
import java.util.Optional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.example.demo.dto.ExpenseDTO;
import com.example.demo.entity.Budget;
import com.example.demo.entity.Expense;
import com.example.demo.entity.User;
import com.example.demo.exception.BudgetExceededException;
import com.example.demo.exception.ExpenseNotFoundException;
import com.example.demo.repository.BudgetRepository;
import com.example.demo.repository.ExpenseRepository;
import com.example.demo.repository.UserRepository;

@Service
public class ExpenseService {

    @Autowired
    private ExpenseRepository expenseRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private BudgetRepository budgetRepository;

    @Autowired
    private BudgetService budgetService;

    public ExpenseService() {
    }

    public ExpenseService(ExpenseRepository expenseRepository, UserRepository userRepository,
                           BudgetRepository budgetRepository, BudgetService budgetService) {
        this.expenseRepository = expenseRepository;
        this.userRepository = userRepository;
        this.budgetRepository = budgetRepository;
        this.budgetService = budgetService;
    }

    public List<Expense> getAllExpenses() {
        return expenseRepository.findAll();
    }

    public Expense getExpenseById(Long id) {
        return expenseRepository.findById(id)
                .orElseThrow(() -> new ExpenseNotFoundException("Expense with ID " + id + " not found."));
    }

    public List<Expense> getExpensesByUser(Long userId) {
        return expenseRepository.findByUser_Id(userId);
    }

    // Expense.date is a plain String (not a real date column), so month
    // filtering is done against the "yyyy-MM" prefix.
    public List<Expense> getExpensesByMonth(Long userId, String month) {
        return expenseRepository.findByUser_Id(userId).stream()
                .filter(e -> e.getDate() != null && e.getDate().startsWith(month))
                .toList();
    }

    public Expense createExpense(ExpenseDTO dto) {
        User user = userRepository.findById(dto.getUserId())
                .orElseThrow(() -> new RuntimeException("User with ID " + dto.getUserId() + " not found."));

        String monthYear = extractMonthYear(dto.getDate());

        // Check the relevant budget (if one exists for this user/category/month)
        // before persisting the expense, and reject the request if it would
        // breach the monthly limit.
        Optional<Budget> budgetOpt = budgetRepository
                .findByUser_IdAndCategory_NameAndMonthYear(dto.getUserId(), dto.getCategory(), monthYear);

        double prospectiveTotal = dto.getAmount();
        if (budgetOpt.isPresent()) {
            Budget budget = budgetOpt.get();
            double currentSpent = (budget.getSpentAmount() != null) ? budget.getSpentAmount() : 0.0;
            prospectiveTotal = currentSpent + dto.getAmount();

            if (budget.getMonthlyLimit() != null && prospectiveTotal > budget.getMonthlyLimit()) {
                throw new BudgetExceededException("Budget limit exceeded for " + dto.getCategory() + ".");
            }
        }

        Expense expense = new Expense();
        expense.setTitle(dto.getTitle());
        expense.setAmount(dto.getAmount());
        expense.setCategory(dto.getCategory());
        expense.setDate(dto.getDate());
        expense.setTransactionRefNo(dto.getTransactionRefNo());
        expense.setNotes(dto.getNotes());
        expense.setPredictedCategory(predictCategory(dto.getTitle(), dto.getCategory()));
        expense.setUser(user);

        Expense saved = expenseRepository.save(expense);

        if (budgetOpt.isPresent()) {
            budgetService.updateSpentAmount(dto.getUserId(), dto.getCategory(), monthYear, prospectiveTotal);
        }

        return saved;
    }

    public Expense updateExpense(Long id, ExpenseDTO dto) {
        Expense expense = getExpenseById(id);
        expense.setTitle(dto.getTitle());
        expense.setAmount(dto.getAmount());
        expense.setCategory(dto.getCategory());
        expense.setDate(dto.getDate());
        expense.setTransactionRefNo(dto.getTransactionRefNo());
        expense.setNotes(dto.getNotes());
        expense.setPredictedCategory(predictCategory(dto.getTitle(), dto.getCategory()));
        return expenseRepository.save(expense);
    }

    public void deleteExpense(Long id) {
        Expense expense = getExpenseById(id);
        expenseRepository.delete(expense);
    }

    // Placeholder classification stub. Replace with a real ML/rule-based model
    // when the predictive classifier is wired in; for now it defaults to the
    // user-selected category so the field is never left null.
    private String predictCategory(String title, String category) {
        return category;
    }

    private String extractMonthYear(String date) {
        if (date != null && date.length() >= 7) {
            return date.substring(0, 7);
        }
        return date;
    }
}