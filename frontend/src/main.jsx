import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { Provider } from "react-redux";

import "./index.css";

import App from "./App.jsx";
import store from "./store/index.js";
import AuthInitializer from "./components/auth/AuthInitializer.jsx";

import { ThemeProvider, getInitialTheme } from "./context/ThemeContext.jsx";

const initialTheme = getInitialTheme();

document.documentElement.classList.toggle("dark", initialTheme === "dark");

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <ThemeProvider initialTheme={initialTheme}>
      <Provider store={store}>
        <AuthInitializer>
          <App />
        </AuthInitializer>
      </Provider>
    </ThemeProvider>
  </StrictMode>,
);
