import express from "express";
import {
  createTodo,
  deleteTodo,
  getAllTodos,
  getTodoById,
  updateTodo,
} from "../src/controllers/TodoController.js";
import {
  createCategory,
  deleteCategory,
  getCategories,
  getCategoryById,
  updateCategory,
} from "../src/controllers/CategoryController.js";
import {
  forgotPassword,
  loginUser,
  registerUser,
  resetPassword,
} from "../src/controllers/UserController.js";

const router = express.Router();

// Todo routes
router.get("/todos", getAllTodos);
router.get("/todos/:id", getTodoById);
router.post("/todos", createTodo);
router.put("/todos/:id", updateTodo);
router.delete("/todos/:id", deleteTodo);

// Category routes
router.get("/categories", getCategories);
router.get("/categories/:id", getCategoryById);
router.post("/categories", createCategory);
router.put("/categories/:id", updateCategory);
router.delete("/categories/:id", deleteCategory);

// User routes
router.post("/users/register", registerUser);
router.post("/users/login", loginUser);
router.post("/users/forgot-password", forgotPassword);
router.post("/users/reset-password", resetPassword);

export default router;
