import { useMemo, useState } from "react";

import {
  CategorySelect,
  Navbar,
  RateLimiterMsg,
  TodoCard,
  TodosEmptyState,
} from "../components";
import useTodos from "../hooks/useTodos";

const Home = () => {
  const {
    todos,
    loading,
    isRateLimited,
    deleteTodo,
    completeTodo,
    categories,
    categoriesLoading,
  } = useTodos();

  const [selectedCategory, setSelectedCategory] = useState("__all__");

  const filteredTodos = useMemo(() => {
    if (selectedCategory === "__all__") return todos;
    if (selectedCategory === "__none__") {
      return todos.filter((todo) => !todo.category);
    }
    return todos.filter((todo) => todo.category?._id === selectedCategory);
  }, [selectedCategory, todos]);

  const progressStats = useMemo(() => {
    const completed = filteredTodos.filter((todo) => todo.completed).length;
    const total = filteredTodos.length;
    const percentage = total > 0 ? Math.round((completed / total) * 100) : 0;
    return { completed, total, percentage };
  }, [filteredTodos]);

  return (
    <div className="min-h-screen">
      <Navbar />

      {isRateLimited && <RateLimiterMsg />}

      <div className="max-w-7xl mx-auto p-4 mt-6 space-y-6">
        <CategorySelect
          label="Filter by category"
          value={selectedCategory}
          onChange={setSelectedCategory}
          categories={categories}
          isLoading={categoriesLoading}
          includeAllOption
          allLabel="All categories"
          allValue="__all__"
          includeNoneOption
          noneLabel="Uncategorized"
          noneValue="__none__"
          showManageLink
        />

        {!loading && filteredTodos.length > 0 && !isRateLimited && (
          <div className="bg-base-200 rounded-2xl p-6 border border-base-300 relative">
            <button className="absolute top-4 right-4 text-base-content/60 hover:text-base-content">
              ×
            </button>
            <div className="flex items-start gap-4">
              <div className="relative flex-shrink-0">
                <svg className="w-16 h-16 transform -rotate-90">
                  <circle
                    cx="32"
                    cy="32"
                    r="28"
                    stroke="currentColor"
                    strokeWidth="6"
                    fill="none"
                    className="text-base-300"
                  />
                  <circle
                    cx="32"
                    cy="32"
                    r="28"
                    stroke="currentColor"
                    strokeWidth="6"
                    fill="none"
                    strokeDasharray={`${2 * Math.PI * 28}`}
                    strokeDashoffset={`${
                      2 * Math.PI * 28 * (1 - progressStats.percentage / 100)
                    }`}
                    className="text-primary transition-all duration-500 ease-out"
                    strokeLinecap="round"
                  />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-lg font-bold text-primary">
                    {progressStats.percentage}%
                  </span>
                </div>
              </div>
              <div className="flex-1 pt-1">
                <h3 className="text-lg font-semibold text-base-content mb-1">
                  You've completed {progressStats.completed} out of{" "}
                  {progressStats.total} tasks.
                </h3>
                <p className="text-base-content/80 mb-2">
                  {progressStats.percentage === 100
                    ? "Amazing! You've completed all tasks!"
                    : progressStats.percentage >= 50
                    ? "You're halfway there! Keep it up!"
                    : "Keep going! You've got this!"}
                </p>
                <div className="flex items-center gap-2 text-sm text-base-content/70">
                  <svg
                    className="w-4 h-4"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                    />
                  </svg>
                  <span>
                    Tasks due today:{" "}
                    {filteredTodos.filter((t) => !t.completed).length}
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}

        {loading ? (
          <div className="text-center text-primary py-10">Loading todos...</div>
        ) : filteredTodos.length > 0 && !isRateLimited ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredTodos.map((todo) => (
              <TodoCard
                key={todo._id}
                todo={todo}
                onDelete={deleteTodo}
                onUpdate={completeTodo}
              />
            ))}
          </div>
        ) : (
          <TodosEmptyState />
        )}
      </div>
    </div>
  );
};

export default Home;
