import { useCallback, useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";

import api from "../services/api";
import TodoContext from "./TodoContext.js";

const handleRateLimitToast = () => {
  toast.error("Slow down! You're being rate limited. Please try again later.", {
    duration: 5000,
    icon: "⚠️",
  });
};

export const TodoProvider = ({ children }) => {
  const [todos, setTodos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isRateLimited, setIsRateLimited] = useState(false);
  const [categories, setCategories] = useState([]);
  const [categoriesLoading, setCategoriesLoading] = useState(true);

  const handleRateLimit = useCallback((error) => {
    if (error?.response?.status === 429) {
      setIsRateLimited(true);
      handleRateLimitToast();
      return true;
    }
    return false;
  }, []);

  const fetchTodos = useCallback(async () => {
    setLoading(true);
    try {
      const response = await api.get("/todos");
      setTodos(response.data);
      setIsRateLimited(false);
    } catch (error) {
      if (!handleRateLimit(error)) {
        toast.error("Failed to fetch todos. Please try again later.");
        console.error("Error fetching todos:", error);
      }
    } finally {
      setLoading(false);
    }
  }, [handleRateLimit]);

  const fetchCategories = useCallback(async () => {
    setCategoriesLoading(true);
    try {
      const response = await api.get("/categories");
      setCategories(response.data);
    } catch (error) {
      console.error("Error fetching categories:", error);
      toast.error("Failed to fetch categories.");
    } finally {
      setCategoriesLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTodos();
    fetchCategories();
  }, [fetchTodos, fetchCategories]);

  const createTodo = useCallback(
    async (payload) => {
      try {
        const requestPayload = { ...payload };
        if (!requestPayload.categoryId) {
          delete requestPayload.categoryId;
        }
        if (!requestPayload.emoji) {
          delete requestPayload.emoji;
        }
        const response = await api.post("/todos", requestPayload);
        const newTodo = response.data.todo ?? response.data;
        setTodos((prev) => [newTodo, ...prev]);
        setIsRateLimited(false);
        return newTodo;
      } catch (error) {
        handleRateLimit(error);
        throw error;
      }
    },
    [handleRateLimit]
  );

  const updateTodo = useCallback(
    async (id, payload) => {
      try {
        const requestPayload = { ...payload };
        if (
          requestPayload.categoryId === "" ||
          requestPayload.categoryId === null
        ) {
          requestPayload.categoryId = "";
        } else if (!requestPayload.categoryId) {
          delete requestPayload.categoryId;
        }
        if (
          requestPayload.emoji === "" ||
          requestPayload.emoji === null
        ) {
          requestPayload.emoji = "";
        } else if (!requestPayload.emoji) {
          delete requestPayload.emoji;
        }
        const response = await api.put(`/todos/${id}`, requestPayload);
        const updatedTodo = response.data.todo ?? response.data;
        setTodos((prev) =>
          prev.map((todo) => (todo._id === id ? updatedTodo : todo))
        );
        return updatedTodo;
      } catch (error) {
        handleRateLimit(error);
        throw error;
      }
    },
    [handleRateLimit]
  );

  const deleteTodo = useCallback(
    async (id) => {
      try {
        await api.delete(`/todos/${id}`);
        setTodos((prev) => prev.filter((todo) => todo._id !== id));
      } catch (error) {
        handleRateLimit(error);
        throw error;
      }
    },
    [handleRateLimit]
  );

  const completeTodo = useCallback(
    async (id, updates) => {
      return updateTodo(id, updates);
    },
    [updateTodo]
  );

  const getTodoById = useCallback(
    async (id) => {
      const existing = todos.find((todo) => todo._id === id);
      if (existing) {
        return existing;
      }

      try {
        const response = await api.get(`/todos/${id}`);
        return response.data;
      } catch (error) {
        handleRateLimit(error);
        throw error;
      }
    },
    [handleRateLimit, todos]
  );

  const createCategory = useCallback(async (payload) => {
    const requestPayload = { ...payload };
    if (!requestPayload.emoji) {
      delete requestPayload.emoji;
    }
    const response = await api.post("/categories", requestPayload);
    const newCategory = response.data.category ?? response.data;
    setCategories((prev) =>
      [...prev, newCategory].sort((a, b) => a.name.localeCompare(b.name))
    );
    return newCategory;
  }, []);

  const updateCategory = useCallback(
    async (id, payload) => {
      const requestPayload = { ...payload };
      if (
        requestPayload.emoji === "" ||
        requestPayload.emoji === null
      ) {
        requestPayload.emoji = "";
      } else if (!requestPayload.emoji) {
        delete requestPayload.emoji;
      }
      const response = await api.put(`/categories/${id}`, requestPayload);
      const updatedCategory = response.data.category ?? response.data;
      setCategories((prev) =>
        prev
          .map((category) => (category._id === id ? updatedCategory : category))
          .sort((a, b) => a.name.localeCompare(b.name))
      );
      // refresh todos to reflect new category data
      fetchTodos();
      return updatedCategory;
    },
    [fetchTodos]
  );

  const deleteCategory = useCallback(async (id) => {
    await api.delete(`/categories/${id}`);
    setCategories((prev) => prev.filter((category) => category._id !== id));
    setTodos((prev) =>
      prev.map((todo) =>
        todo.category?._id === id ? { ...todo, category: null } : todo
      )
    );
  }, []);

  const value = useMemo(
    () => ({
      todos,
      loading,
      isRateLimited,
      categories,
      categoriesLoading,
      fetchTodos,
      fetchCategories,
      createTodo,
      updateTodo,
      completeTodo,
      deleteTodo,
      getTodoById,
      createCategory,
      updateCategory,
      deleteCategory,
    }),
    [
      todos,
      loading,
      isRateLimited,
      categories,
      categoriesLoading,
      fetchTodos,
      fetchCategories,
      createTodo,
      updateTodo,
      completeTodo,
      deleteTodo,
      getTodoById,
      createCategory,
      updateCategory,
      deleteCategory,
    ]
  );

  return <TodoContext.Provider value={value}>{children}</TodoContext.Provider>;
};
