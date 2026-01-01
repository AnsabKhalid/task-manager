import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeftIcon } from "lucide-react";
import toast from "react-hot-toast";

import { CategorySelect, EmojiPicker } from "../components";
import useTodos from "../hooks/useTodos";

const AddTodo = () => {
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [emoji, setEmoji] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { createTodo, categories, categoriesLoading } = useTodos();

  const [selectedDate, setSelectedDate] = useState(
    new Date().toISOString().slice(0, 16) // Format: "YYYY-MM-DDTHH:MM"
  );

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!title.trim() || !content.trim()) {
      toast.error("Title and details are required.");
      return;
    }

    try {
      setLoading(true);
      await createTodo({ title, content, emoji, date: selectedDate, categoryId });
      toast.success("Todo created successfully.");
      setTitle("");
      setContent("");
      setCategoryId("");
      setEmoji("");
      navigate("/");
      console.log("todo data", {
        title,
        content,
        date: selectedDate,
        categoryId,
      });
    } catch (error) {
      console.error("Error creating todo:", error);
      toast.error("Failed to create todo. Please try again later.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-base-200">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-2xl mx-auto">
          <Link to="/" className="btn btn-ghost mb-6">
            <ArrowLeftIcon className="size-5" /> Back to Home
          </Link>

          <div className="card bg-base-100">
            <div className="card-body">
              <h2 className="card-title mb-4">Create New Todo</h2>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="form-control mb-4">
                  <label className="label">
                    <span className="label-text">Title</span>
                  </label>
                  <input
                    type="text"
                    placeholder="Todo Title"
                    className="input input-bordered"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    autoFocus
                  />
                </div>

                <EmojiPicker
                  label="Emoji"
                  value={emoji}
                  onChange={setEmoji}
                  name={title}
                  type="todo"
                  placeholder="Add emoji to this todo"
                />

                <div className="form-control mb-4">
                  <label className="label">
                    <span className="label-text">Details</span>
                  </label>
                  <textarea
                    placeholder="What do you need to do?"
                    className="textarea textarea-bordered h-32"
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                  ></textarea>
                </div>

                <div className="form-control mb-4">
                  <label className="label">
                    <span className="label-text">Date</span>
                  </label>
                  <input
                    type="datetime-local"
                    className="input input-bordered"
                    value={selectedDate}
                    onChange={(e) => setSelectedDate(e.target.value)}
                  />
                </div>

                <CategorySelect
                  value={categoryId}
                  onChange={setCategoryId}
                  categories={categories}
                  isLoading={categoriesLoading}
                  noneLabel="No category"
                />

                <div className="card-actions justify-end">
                  <button
                    type="submit"
                    className={`btn btn-primary hover:text-white ${
                      loading ? "loading" : ""
                    }`}
                    disabled={loading}
                  >
                    {loading ? "Creating..." : "Create Todo"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AddTodo;
