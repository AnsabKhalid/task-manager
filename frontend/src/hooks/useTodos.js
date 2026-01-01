import { useContext } from "react";

import TodoContext from "../contexts/TodoContext.js";

const useTodos = () => {
  const context = useContext(TodoContext);
  if (!context) {
    throw new Error("useTodos must be used within a TodoProvider");
  }
  return context;
};

export default useTodos;


