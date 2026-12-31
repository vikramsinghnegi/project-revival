import { Moon, Sun } from "lucide-react";
import { useLayoutEffect, useState } from "react";

const key = "aarvana:theme";

function apply(dark: boolean) {
  document.documentElement.toggleAttribute("data-aarvana-night", dark);
}

export function ThemeToggle() {
  const [dark, setDark] = useState(false);
  useLayoutEffect(() => {
    function sync() {
      try {
        apply(localStorage.getItem(key) === "dark");
      } catch {
        // Storage may be unavailable. The toggle still works in this tab.
      }
      setDark(document.documentElement.hasAttribute("data-aarvana-night"));
    }
    sync();
    const update = (event: StorageEvent) => {
      if (event.key === key || event.key === null) sync();
    };
    window.addEventListener("storage", update);
    return () => window.removeEventListener("storage", update);
  }, []);

  function toggle() {
    const next = !dark;
    setDark(next);
    apply(next);
    try {
      localStorage.setItem(key, next ? "dark" : "light");
    } catch {
      // The current page still reflects the selected theme.
    }
  }

  return (
    <button
      className="aarvana-theme-toggle"
      type="button"
      aria-label="Dark mode"
      aria-pressed={dark}
      title={dark ? "Switch to light mode" : "Switch to dark mode"}
      onClick={toggle}
    >
      <Moon size={18} aria-hidden="true" />
      <Sun size={19} aria-hidden="true" />
    </button>
  );
}
