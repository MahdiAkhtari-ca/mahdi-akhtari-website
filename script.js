// Live clock (your visitor's local time)
function updateClock() {
  const now = new Date();
  document.getElementById("day").textContent =
    now.toLocaleDateString("en-US", { weekday: "long" });
  document.getElementById("time").textContent =
    now.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
}
updateClock();
setInterval(updateClock, 1000 * 15);

// Footer year
document.getElementById("year").textContent = new Date().getFullYear();

// Light / dark mode, remembered between visits
const root = document.documentElement;
const toggle = document.getElementById("themeToggle");
const toggleText = toggle.querySelector(".toggle-text");
const sun = toggle.querySelector(".sun");

function applyTheme(theme) {
  root.setAttribute("data-theme", theme);
  const dark = theme === "dark";
  toggleText.textContent = dark ? "Switch to light mode" : "Switch to dark mode";
  sun.textContent = dark ? "☾" : "☀";
}

let saved = "light";
try { saved = localStorage.getItem("theme") || "light"; } catch (e) {}
applyTheme(saved);

toggle.addEventListener("click", () => {
  const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
  applyTheme(next);
  try { localStorage.setItem("theme", next); } catch (e) {}
});
