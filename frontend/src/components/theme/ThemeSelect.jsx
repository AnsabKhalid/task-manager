import { useEffect, useMemo, useState } from "react";
import { ChevronDownIcon, PaletteIcon } from "lucide-react";

import { DAISYUI_THEMES, DEFAULT_THEME } from "../../constants/themes";

const THEME_STORAGE_KEY = "todo-app-theme";

const ThemeSelect = () => {
  const [theme, setTheme] = useState(() => {
    if (typeof window === "undefined") return DEFAULT_THEME;
    return localStorage.getItem(THEME_STORAGE_KEY) ?? DEFAULT_THEME;
  });

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem(THEME_STORAGE_KEY, theme);
  }, [theme]);

  const handleThemeChange = (value) => {
    setTheme(value);
  };

  const themeOptions = useMemo(
    () => DAISYUI_THEMES.map((name) => ({ label: name, value: name })),
    []
  );

  return (
    <div className="dropdown dropdown-end">
      <label tabIndex={0} className="btn btn-ghost gap-2">
        <PaletteIcon className="size-4" />
        <span className="hidden sm:inline">Theme: {theme}</span>
        <ChevronDownIcon className="size-4" />
      </label>
      <ul
        tabIndex={0}
        className="dropdown-content z-20 menu p-2 shadow bg-base-100 rounded-box w-52 max-h-64 overflow-auto mt-3"
      >
        {themeOptions.map((option) => (
          <li key={option.value}>
            <button
              type="button"
              className={theme === option.value ? "active" : ""}
              onClick={() => handleThemeChange(option.value)}
            >
              <span className="capitalize">{option.label}</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default ThemeSelect;
