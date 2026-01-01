import { Route, Routes } from "react-router-dom";

import AddTodo from "./pages/AddTodo";
import Calendar from "./pages/Calendar";
import Categories from "./pages/Categories";
import Home from "./pages/Home";
import NotFound from "./pages/NotFound";
import Settings from "./pages/Settings";
import TodoDetails from "./pages/TodoDetails";

const AppRouter = () => {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/create" element={<AddTodo />} />
      <Route path="/todos/:id" element={<TodoDetails />} />
      <Route path="/categories" element={<Categories />} />
      <Route path="/calendar" element={<Calendar />} />
      <Route path="/settings" element={<Settings />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
};

export default AppRouter;


