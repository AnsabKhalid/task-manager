import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeftIcon, LoaderIcon, Trash2Icon } from "lucide-react";
import toast from "react-hot-toast";

import useTodos from "../hooks/useTodos";
import { getContrastTextColor } from "../utils";
import { EmojiPicker } from "../components";

const defaultForm = {
  name: "",
  color: "#00FF90",
  emoji: "",
  description: "",
};

const Categories = () => {
  const {
    categories,
    categoriesLoading,
    createCategory,
    updateCategory,
    deleteCategory,
  } = useTodos();

  const [form, setForm] = useState(defaultForm);
  const [editingId, setEditingId] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const resetForm = () => {
    setForm(defaultForm);
    setEditingId(null);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!form.name.trim()) {
      toast.error("Category name is required.");
      return;
    }

    try {
      setSubmitting(true);
      if (editingId) {
        await updateCategory(editingId, form);
        toast.success("Category updated.");
      } else {
        await createCategory(form);
        toast.success("Category created.");
      }
      resetForm();
    } catch (error) {
      console.error("Error saving category:", error);
      const message =
        error.response?.data?.message || "Failed to save category.";
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = (category) => {
    setEditingId(category._id);
    setForm({
      name: category.name,
      color: category.color,
      emoji: category.emoji || "",
      description: category.description || "",
    });
  };

  const handleDelete = async (category) => {
    if (
      !window.confirm(
        `Delete category "${category.name}"? This cannot be undone.`
      )
    ) {
      return;
    }

    try {
      await deleteCategory(category._id);
      toast.success("Category deleted.");
      if (editingId === category._id) {
        resetForm();
      }
    } catch (error) {
      console.error("Error deleting category:", error);
      const message =
        error.response?.data?.message ||
        "Failed to delete category. Ensure no todos are using it.";
      toast.error(message);
    }
  };

  return (
    <div className="min-h-screen bg-base-200 p-6">
      <div className="max-w-5xl mx-auto space-y-8">
        <div className="flex items-center justify-between">
          <Link to="/" className="btn btn-ghost">
            <ArrowLeftIcon className="size-5" />
            Back to Home
          </Link>
          {editingId && (
            <button className="btn btn-ghost" onClick={resetForm}>
              Cancel edit
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="card bg-base-100 lg:col-span-1">
            <div className="card-body space-y-4">
              <h2 className="card-title">
                {editingId ? "Edit Category" : "Create Category"}
              </h2>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="form-control">
                  <label className="label">
                    <span className="label-text">Name</span>
                  </label>
                  <input
                    type="text"
                    name="name"
                    className="input input-bordered"
                    value={form.name}
                    onChange={handleChange}
                    placeholder="e.g. Work, Personal"
                  />
                </div>

                <EmojiPicker
                  label="Emoji"
                  value={form.emoji}
                  onChange={(value) => setForm((prev) => ({ ...prev, emoji: value }))}
                  name={form.name}
                  type="category"
                  placeholder="Pick category emoji"
                />

                <div className="form-control">
                  <label className="label">
                    <span className="label-text">Color</span>
                  </label>
                  <input
                    type="color"
                    name="color"
                    className="input input-bordered h-12 p-2 w-12"
                    value={form.color}
                    onChange={handleChange}
                  />
                </div>

                <div className="form-control">
                  <label className="label">
                    <span className="label-text">Description</span>
                  </label>
                  <textarea
                    name="description"
                    className="textarea textarea-bordered"
                    placeholder="Optional description"
                    value={form.description}
                    onChange={handleChange}
                  />
                </div>

                <button
                  type="submit"
                  className={`btn btn-primary w-full ${
                    submitting ? "loading" : ""
                  }`}
                  disabled={submitting}
                >
                  {submitting
                    ? "Saving..."
                    : editingId
                    ? "Update Category"
                    : "Create Category"}
                </button>
              </form>
            </div>
          </div>

          <div className="card bg-base-100 lg:col-span-2">
            <div className="card-body">
              <h2 className="card-title mb-4">Existing Categories</h2>

              {categoriesLoading ? (
                <div className="flex items-center justify-center py-20">
                  <LoaderIcon className="size-8 animate-spin" />
                </div>
              ) : categories.length === 0 ? (
                <p className="text-base-content/70">
                  No categories yet. Create your first category to stay
                  organized.
                </p>
              ) : (
                <div className="space-y-3">
                  {categories.map((category) => (
                    <div
                      key={category._id}
                      className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border border-base-200 rounded-lg p-4"
                      style={{ borderLeft: `4px solid ${category.color}` }}
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <p className="font-semibold">{category.name}</p>
                          {category.emoji && <span className="text-2xl">{category.emoji}</span>}
                          <span
                            className="px-2 py-1 rounded-full text-xs font-semibold"
                            style={{
                              backgroundColor: category.color,
                              color: getContrastTextColor(category.color),
                            }}
                          >
                            {category.color?.toUpperCase()}
                          </span>
                        </div>
                        {category.description && (
                          <p className="text-sm text-base-content/70">
                            {category.description}
                          </p>
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          className="btn btn-ghost btn-sm"
                          onClick={() => handleEdit(category)}
                        >
                          Edit
                        </button>
                        <button
                          className="btn btn-outline btn-error btn-sm"
                          onClick={() => handleDelete(category)}
                        >
                          <Trash2Icon className="size-4" />
                          Delete
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Categories;

