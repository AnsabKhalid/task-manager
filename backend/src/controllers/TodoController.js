import Todo from "../models/Todo.js";
import Category from "../models/Category.js";

const buildFilter = ({ search, categoryId }) => {
  const filter = {};

  if (search) {
    filter.$or = [
      { title: { $regex: search, $options: "i" } },
      { content: { $regex: search, $options: "i" } },
    ];
  }

  if (categoryId) {
    filter.category = categoryId;
  }

  return filter;
};

export async function getAllTodos(req, res) {
  try {
    const { search, categoryId } = req.query ?? {};
    const filter = buildFilter({ search, categoryId });

    const todos = await Todo.find(filter)
      .populate("category")
      .sort({ createdAt: -1 });

    return res.status(200).json(todos);
  } catch (error) {
    return res.status(500).json({ message: "Server Error", error });
  }
}

export async function getTodoById(req, res) {
  try {
    const { id } = req.params;
    const todo = await Todo.findById(id).populate("category");

    if (!todo) {
      return res.status(404).json({ message: "Todo not found" });
    }

    return res.status(200).json(todo);
  } catch (error) {
    return res.status(500).json({ message: "Server Error", error });
  }
}

export async function createTodo(req, res) {
  try {
    const { title, content, date, emoji, categoryId } = req.body;

    if (!title || !content) {
      return res
        .status(400)
        .json({ message: "Title and content are required" });
    }

    let category = undefined;
    if (categoryId) {
      const existingCategory = await Category.findById(categoryId);
      if (!existingCategory) {
        return res.status(400).json({ message: "Invalid category selected" });
      }
      category = existingCategory._id;
    }

    console.log("Creating todo with data:", {
      title,
      content,
      date,
      categoryId,
    });

    const todo = await Todo.create({ title, content, date, emoji, category });
    await todo.populate("category");

    return res.status(201).json({ message: "Todo created successfully", todo });
  } catch (error) {
    console.error("Error creating todo:", error);
    return res.status(500).json({ message: "Server Error", error });
  }
}

export async function updateTodo(req, res) {
  try {
    const { id } = req.params;
    const { title, content, completed, emoji, categoryId } = req.body;

    const updates = {};

    if (typeof title === "string") updates.title = title;
    if (typeof content === "string") updates.content = content;
    if (typeof completed === "boolean") updates.completed = completed;
    if (typeof emoji === "string") updates.emoji = emoji.trim();

    if (categoryId === "" || categoryId === null) {
      updates.category = undefined;
    } else if (categoryId) {
      const existingCategory = await Category.findById(categoryId);
      if (!existingCategory) {
        return res.status(400).json({ message: "Invalid category selected" });
      }
      updates.category = existingCategory._id;
    }

    const todo = await Todo.findByIdAndUpdate(id, updates, {
      new: true,
    }).populate("category");

    if (!todo) {
      return res.status(404).json({ message: "Todo not found" });
    }

    return res
      .status(200)
      .json({ message: `Todo with id ${id} updated successfully`, todo });
  } catch (error) {
    return res.status(500).json({ message: "Server Error", error });
  }
}

export async function deleteTodo(req, res) {
  try {
    const { id } = req.params;
    const todo = await Todo.findByIdAndDelete(id);

    if (!todo) {
      return res.status(404).json({ message: "Todo not found" });
    }

    return res
      .status(200)
      .json({ message: `Todo with id ${id} deleted successfully` });
  } catch (error) {
    return res.status(500).json({ message: "Server Error", error });
  }
}
