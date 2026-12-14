package com.example.demo.service;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.example.demo.dto.CategoryDTO;
import com.example.demo.entity.Category;
import com.example.demo.repository.CategoryRepository;

@Service
public class CategoryService {

    @Autowired
    private CategoryRepository categoryRepository;

    public CategoryService() {
    }

    public CategoryService(CategoryRepository categoryRepository) {
        this.categoryRepository = categoryRepository;
    }

    public List<Category> getAllCategories() {
        return categoryRepository.findAll();
    }

    public Category getCategoryById(Long id) {
        return categoryRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Category with ID " + id + " not found."));
    }

    // ADMIN only - enforced at the controller layer via @PreAuthorize
    public Category createCategory(CategoryDTO dto) {
        Category category = new Category();
        category.setName(dto.getName());
        category.setDescription(dto.getDescription());
        category.setIconCode(dto.getIconCode());
        category.setColorHex(dto.getColorHex());
        category.setIsActive(true);
        return categoryRepository.save(category);
    }

    // ADMIN only - enforced at the controller layer via @PreAuthorize
    public Category updateCategory(Long id, CategoryDTO dto) {
        Category category = getCategoryById(id);
        category.setName(dto.getName());
        category.setDescription(dto.getDescription());
        category.setIconCode(dto.getIconCode());
        category.setColorHex(dto.getColorHex());
        return categoryRepository.save(category);
    }

    // ADMIN only - enforced at the controller layer via @PreAuthorize
    public void deleteCategory(Long id) {
        Category category = getCategoryById(id);
        categoryRepository.delete(category);
    }
}