import api from "./api";

const CategoryService = {
  getAll: () => api.get("/categories"),

  getById: (id) => api.get(`/categories/${id}`),

  create: (categoryData) =>
    api.post("/categories", categoryData),

  update: (id, categoryData) =>
    api.put(`/categories/${id}`, categoryData),

  delete: (id) =>
    api.delete(`/categories/${id}`),
};

export default CategoryService;