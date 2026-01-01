import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeftIcon, LoaderIcon, Trash2Icon } from "lucide-react";
import toast from "react-hot-toast";

import { CategorySelect, EmojiPicker } from "../components";
import useTodos from "../hooks/useTodos";

const TodoDetails = () => {
  const [todo, setTodo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const { id } = useParams();
  const navigate = useNavigate();

  const {
    deleteTodo,
    getTodoById,
    updateTodo,
    categories,
    categoriesLoading,
  } = useTodos();
  const [categoryId, setCategoryId] = useState("");
  const [emoji, setEmoji] = useState("");

  useEffect(() => {
    const fetchTodo = async () => {
      try {
        const data = await getTodoById(id);
        setTodo(data);
        setEmoji(data?.emoji ?? "");
        setCategoryId(data?.category?._id ?? "");
      } catch (error) {
        console.error("Error fetching todo:", error);
        toast.error("Failed to fetch todo. Please try again later.");
      } finally {
        setLoading(false);
      }
    };

    fetchTodo();
  }, [getTodoById, id]);

  const handleDelete = async () => {
    if (!window.confirm("Are you sure you want to delete this todo?")) {
      return;
    }

    try {
      await deleteTodo(id);
      toast.success("Todo deleted successfully");
      navigate("/");
    } catch (error) {
      console.error("Error deleting todo:", error);
      toast.error("Failed to delete todo. Please try again later.");
    }
  };

  const handleSave = async () => {
    if (!todo.title.trim() || !todo.content.trim()) {
      toast.error("Title and details cannot be empty");
      return;
    }

    setSaving(true);
    try {
      await updateTodo(id, {
        title: todo.title,
        content: todo.content,
        completed: todo.completed,
        emoji,
        categoryId,
      });
      toast.success("Todo saved successfully");
      navigate("/");
    } catch (error) {
      console.error("Error saving todo:", error);
      toast.error("Failed to save todo. Please try again later.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-base-200 flex items-center justify-center">
        <LoaderIcon className="animate-spin size-10" />
      </div>
    );
  }

  if (!todo) {
    return (
      <div className="min-h-screen bg-base-200 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-4">Todo not found</h2>
          <Link to="/" className="btn btn-primary">
            <ArrowLeftIcon className="size-5" />
            Back to Home
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-base-200 p-6">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-2xl mx-auto">
          <div className="flex items-center justify-between mb-6">
            <Link to="/" className="btn btn-ghost">
              <ArrowLeftIcon className="size-5" />
              Back to Home
            </Link>
            <button
              onClick={handleDelete}
              className="btn btn-error btn-outline"
            >
              <Trash2Icon className="h-5 w-5" />
              Delete Todo
            </button>
          </div>

          <div className="card bg-base-100">
            <div className="card-body space-y-4">
              <div className="form-control">
                <label className="label">
                  <span className="label-text">Title</span>
                </label>
                <input
                  type="text"
                  value={todo.title}
                  onChange={(e) => setTodo({ ...todo, title: e.target.value })}
                  className="input input-bordered"
                  placeholder="Todo title"
                />
              </div>

              <EmojiPicker
                label="Emoji"
                value={emoji}
                onChange={setEmoji}
                name={todo.title}
                type="todo"
                placeholder="Add emoji to this todo"
              />

              <div className="form-control">
                <label className="label">
                  <span className="label-text">Details</span>
                </label>
                <textarea
                  value={todo.content}
                  onChange={(e) =>
                    setTodo({ ...todo, content: e.target.value })
                  }
                  className="textarea textarea-bordered h-32"
                  placeholder="Todo details"
                />
              </div>

              <div className="form-control">
                <label className="label cursor-pointer">
                  <span className="label-text">Completed</span>
                  <input
                    type="checkbox"
                    className="toggle toggle-primary"
                    checked={todo.completed}
                    onChange={(e) =>
                      setTodo({ ...todo, completed: e.target.checked })
                    }
                  />
                </label>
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
                  onClick={handleSave}
                  className="btn btn-primary"
                  disabled={saving}
                >
                  {saving ? (
                    <>
                      <LoaderIcon className="animate-spin h-5 w-5" />
                      Saving...
                    </>
                  ) : (
                    "Save Changes"
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TodoDetails;
