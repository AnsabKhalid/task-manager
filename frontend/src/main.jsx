import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { Toaster } from "react-hot-toast";

import App from "./App.jsx";
import { AppSettingsProvider } from "./contexts/AppSettingsContext.jsx";
import { TodoProvider } from "./contexts/TodoContext.jsx";
import "./index.css";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <BrowserRouter>
      <AppSettingsProvider>
        <TodoProvider>
          <App />
          <Toaster />
        </TodoProvider>
      </AppSettingsProvider>
    </BrowserRouter>
  </StrictMode>
);
