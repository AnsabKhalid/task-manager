import daisyui from "daisyui";
import { DAISYUI_THEMES } from "./src/constants/themes.js";

/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {},
  },
  plugins: [daisyui],
  daisyui: {
    themes: DAISYUI_THEMES,
    darkTheme: "dark",
  },
};
