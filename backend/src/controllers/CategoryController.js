import Category from "../models/Category.js";
import Todo from "../models/Todo.js";

export async function getCategories(req, res) {
  try {
    const categories = await Category.find().sort({ name: 1 });
    return res.status(200).json(categories);
  } catch (error) {
    return res.status(500).json({ message: "Server Error", error });
  }
}

export async function getCategoryById(req, res) {
  try {
    const { id } = req.params;
    const category = await Category.findById(id);

    if (!category) {
      return res.status(404).json({ message: "Category not found" });
    }

    return res.status(200).json(category);
  } catch (error) {
    return res.status(500).json({ message: "Server Error", error });
  }
}

export async function createCategory(req, res) {
  try {
    const { name, color, emoji, description } = req.body;

    if (!name?.trim()) {
      return res.status(400).json({ message: "Category name is required" });
    }

    const existing = await Category.findOne({ name: name.trim() });
    if (existing) {
      return res
        .status(409)
        .json({ message: "Category with that name already exists" });
    }

    const category = await Category.create({
      name: name.trim(),
      color,
      emoji,
      description,
    });

    return res
      .status(201)
      .json({ message: "Category created successfully", category });
  } catch (error) {
    return res.status(500).json({ message: "Server Error", error });
  }
}

export async function updateCategory(req, res) {
  try {
    const { id } = req.params;
    const { name, color, emoji, description } = req.body;

    const category = await Category.findById(id);
    if (!category) {
      return res.status(404).json({ message: "Category not found" });
    }

    if (name) {
      const existing = await Category.findOne({
        _id: { $ne: id },
        name: name.trim(),
      });
      if (existing) {
        return res
          .status(409)
          .json({ message: "Another category already uses that name" });
      }
      category.name = name.trim();
    }

    if (typeof color === "string") {
      category.color = color;
    }

    if (typeof description === "string") {
      category.description = description;
    }

    if (typeof emoji === "string") {
      category.emoji = emoji.trim();
    }

    await category.save();

    return res.status(200).json({
      message: `Category with id ${id} updated successfully`,
      category,
    });
  } catch (error) {
    return res.status(500).json({ message: "Server Error", error });
  }
}

export async function deleteCategory(req, res) {
  try {
    const { id } = req.params;
    const category = await Category.findById(id);

    if (!category) {
      return res.status(404).json({ message: "Category not found" });
    }

    const todoCount = await Todo.countDocuments({ category: id });
    if (todoCount > 0) {
      return res.status(400).json({
        message:
          "Cannot delete category that is assigned to existing todos. Please reassign or delete those todos first.",
      });
    }

    await category.deleteOne();

    return res
      .status(200)
      .json({ message: `Category with id ${id} deleted successfully` });
  } catch (error) {
    return res.status(500).json({ message: "Server Error", error });
  }
}




