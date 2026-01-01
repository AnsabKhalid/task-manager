import { useMemo, useState } from "react";
import { ArrowLeft, ArrowRight, CalendarDays, ListTodo } from "lucide-react";
import { Link } from "react-router-dom";

import { Navbar } from "../components";
import useTodos from "../hooks/useTodos";
import { formatDate } from "../utils";

const dayLabels = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

const formatKey = (date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const buildCalendarDays = (referenceDate) => {
  const year = referenceDate.getFullYear();
  const month = referenceDate.getMonth();
  const firstDayOfMonth = new Date(year, month, 1);
  const startWeekday = firstDayOfMonth.getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const days = [];

  for (let i = startWeekday; i > 0; i -= 1) {
    const date = new Date(year, month, 1 - i);
    days.push({ date, inCurrentMonth: false });
  }

  for (let day = 1; day <= daysInMonth; day += 1) {
    days.push({ date: new Date(year, month, day), inCurrentMonth: true });
  }

  while (days.length < 42) {
    const lastDate = days[days.length - 1].date;
    const nextDate = new Date(
      lastDate.getFullYear(),
      lastDate.getMonth(),
      lastDate.getDate() + 1
    );
    days.push({ date: nextDate, inCurrentMonth: false });
  }

  return days;
};

const Calendar = () => {
  const today = useMemo(() => new Date(), []);
  const [currentMonth, setCurrentMonth] = useState(() => {
    return new Date(today.getFullYear(), today.getMonth(), 1);
  });
  const [selectedDate, setSelectedDate] = useState(today);
  const { todos, loading } = useTodos();

  const todoBuckets = useMemo(() => {
    const buckets = {};
    todos.forEach((todo) => {
      if (!todo.date) return;
      const dueDate = new Date(todo.date);
      if (Number.isNaN(dueDate.getTime())) return;
      const key = formatKey(dueDate);
      if (!buckets[key]) {
        buckets[key] = [];
      }
      buckets[key].push(todo);
    });
    Object.values(buckets).forEach((bucket) => {
      bucket.sort(
        (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
      );
    });
    return buckets;
  }, [todos]);

  const days = useMemo(() => buildCalendarDays(currentMonth), [currentMonth]);

  const selectedKey = formatKey(selectedDate);
  const selectedTodos = todoBuckets[selectedKey] || [];

  const noDueDateTodos = useMemo(() => todos.filter((todo) => !todo.date), [
    todos,
  ]);

  const goToMonth = (offset) => {
    setCurrentMonth((prev) => {
      const next = new Date(prev.getFullYear(), prev.getMonth() + offset, 1);
      setSelectedDate((prevSelected) => {
        const newDay = Math.min(
          prevSelected.getDate(),
          new Date(next.getFullYear(), next.getMonth() + 1, 0).getDate()
        );
        return new Date(next.getFullYear(), next.getMonth(), newDay);
      });
      return next;
    });
  };

  const goToToday = () => {
    const next = new Date();
    setCurrentMonth(new Date(next.getFullYear(), next.getMonth(), 1));
    setSelectedDate(next);
  };

  const currentMonthLabel = currentMonth.toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });

  const isSameDay = (dateA, dateB) => {
    return (
      dateA.getFullYear() === dateB.getFullYear() &&
      dateA.getMonth() === dateB.getMonth() &&
      dateA.getDate() === dateB.getDate()
    );
  };

  return (
    <div className="min-h-screen bg-base-200">
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 py-8 space-y-8">
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <div>
            <p className="text-sm uppercase tracking-widest text-primary/70 font-semibold mb-1">
              Schedule
            </p>
            <h1 className="text-4xl font-bold text-base-content flex items-center gap-2">
              <CalendarDays className="size-8 text-primary" />
              Calendar
            </h1>
            <p className="text-base-content/70 mt-1">
              Visualize todos by due date and jump directly into details.
            </p>
          </div>
          <button
            type="button"
            className="btn btn-outline text-lg flex items-center gap-2"
            onClick={goToToday}
          >
            <CalendarDays className="size-5" />
            Today
          </button>
        </div>

        <div className="grid gap-6 lg:grid-cols-[2fr,1fr]">
          <section className="card bg-base-100 shadow-lg border border-base-content/10">
            <div className="card-body space-y-4">
              <div className="flex items-center justify-between gap-3 flex-wrap">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={() => goToMonth(-1)}
                    aria-label="Go to previous month"
                  >
                    <ArrowLeft className="size-4" />
                  </button>
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={() => goToMonth(1)}
                    aria-label="Go to next month"
                  >
                    <ArrowRight className="size-4" />
                  </button>
                </div>
                <p className="text-lg font-semibold text-base-content">
                  {currentMonthLabel}
                </p>
              </div>

              <div className="grid grid-cols-7 gap-2 text-center text-xs font-semibold text-base-content/70 uppercase tracking-wide">
                {dayLabels.map((label) => (
                  <div key={label} className="py-2">
                    {label}
                  </div>
                ))}
              </div>
              <div className="grid grid-cols-7 gap-2">
                {days.map(({ date, inCurrentMonth }) => {
                  const key = formatKey(date);
                  const hasTodos = todoBuckets[key]?.length > 0;
                  const isToday = isSameDay(date, today);
                  const isSelected = isSameDay(date, selectedDate);

                  return (
                    <button
                      type="button"
                      key={key}
                      className={`h-24 rounded-xl border transition-all flex flex-col items-start p-2 gap-1 text-left ${
                        isSelected
                          ? "bg-primary text-primary-content border-primary shadow-lg"
                          : "bg-base-100 border-base-content/20 hover:border-primary/60"
                      } ${inCurrentMonth ? "" : "opacity-50"}`}
                      onClick={() => setSelectedDate(date)}
                    >
                      <div className="flex items-center justify-between w-full text-xs">
                        <span
                          className={`font-semibold ${
                            isSelected
                              ? "text-primary-content"
                              : "text-base-content"
                          }`}
                        >
                          {date.getDate()}
                        </span>
                        {isToday && (
                          <span
                            className={`badge badge-xs py-2 ${
                              isSelected ? "badge-outline" : "badge-primary"
                            }`}
                          >
                            Today
                          </span>
                        )}
                      </div>
                      {hasTodos ? (
                        <div className="flex flex-col gap-1 w-full">
                          {todoBuckets[key].slice(0, 2).map((todo) => (
                            <span
                              key={todo._id}
                              className={`text-xs line-clamp-1 ${
                                isSelected
                                  ? "text-primary-content"
                                  : "text-base-content/80"
                              }`}
                            >
                              • {todo.title}
                            </span>
                          ))}
                          {todoBuckets[key].length > 2 && (
                            <span className="text-[11px] text-primary-content/80">
                              +{todoBuckets[key].length - 2} more
                            </span>
                          )}
                        </div>
                      ) : (
                        <span
                          className={`text-[11px] ${
                            isSelected
                              ? "text-primary-content/80"
                              : "text-base-content/40"
                          }`}
                        >
                          No todos
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </section>

          <aside className="space-y-6">
            <div className="card bg-base-100 border border-base-content/10 shadow-sm">
              <div className="card-body space-y-4">
                <div>
                  <p className="text-sm text-base-content/70 uppercase tracking-wide">
                    {selectedDate.toLocaleDateString("en-US", {
                      weekday: "long",
                      month: "long",
                      day: "numeric",
                    })}
                  </p>
                  <h2 className="text-2xl font-bold">Todos due</h2>
                </div>
                {loading ? (
                  <div className="text-center text-base-content/70 py-4">
                    Loading todos...
                  </div>
                ) : selectedTodos.length > 0 ? (
                  <ul className="space-y-3">
                    {selectedTodos.map((todo) => (
                      <li
                        key={todo._id}
                        className="border border-base-content/10 rounded-xl p-3 flex flex-col gap-1"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <p className="font-semibold text-base-content line-clamp-1">
                            {todo.title}
                          </p>
                          {todo.category?.name && (
                            <span className="badge badge-sm badge-outline text-xs">
                              {todo.category.name}
                            </span>
                          )}
                        </div>
                        <p className="text-sm text-base-content/70 line-clamp-2">
                          {todo.content}
                        </p>
                        <div className="flex items-center justify-between text-xs text-base-content/60">
                          <span>
                            Due{" "}
                            {todo.date ? formatDate(new Date(todo.date)) : "—"}
                          </span>
                          <Link
                            to={`/todos/${todo._id}`}
                            className="link link-primary text-xs"
                          >
                            View
                          </Link>
                        </div>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <div className="text-center py-6 text-base-content/60">
                    No todos due on this day.
                  </div>
                )}
              </div>
            </div>

            {noDueDateTodos.length > 0 && (
              <div className="card bg-base-100 border border-dashed border-base-content/20">
                <div className="card-body space-y-3">
                  <div className="flex items-center gap-2">
                    <ListTodo className="size-5 text-primary" />
                    <div>
                      <p className="font-semibold">No due date</p>
                      <p className="text-xs text-base-content/60">
                        Assign dates so they appear on your calendar.
                      </p>
                    </div>
                  </div>
                  <div className="space-y-2 max-h-56 overflow-auto pr-1">
                    {noDueDateTodos.map((todo) => (
                      <Link
                        to={`/todos/${todo._id}`}
                        key={todo._id}
                        className="flex items-center justify-between text-sm bg-base-200/60 rounded-lg px-3 py-2 hover:bg-base-200 transition-colors"
                      >
                        <span className="line-clamp-1">{todo.title}</span>
                        <span className="text-xs text-base-content/60">
                          Open
                        </span>
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </aside>
        </div>
      </div>
    </div>
  );
};

export default Calendar;
