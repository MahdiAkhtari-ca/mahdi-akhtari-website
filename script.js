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

// ===== Free sample form: opens in place, sends without leaving the page =====
const FORM_ENDPOINT = "https://formsubmit.co/ajax/smehdiakhtari@gmail.com";

const sampleToggle = document.getElementById("sampleToggle");
const samplePanel = document.getElementById("samplePanel");
const sampleClose = document.getElementById("sampleClose");
const sampleForm = document.getElementById("sampleForm");
const formError = document.getElementById("formError");
const formThanks = document.getElementById("formThanks");
const submitBtn = document.getElementById("submitBtn");
const submitText = submitBtn.querySelector(".submit-text");
const websiteLinkField = document.getElementById("websiteLinkField");
// Mouse/trackpad devices get the cursor placed in the first field. Touch phones
// don't: focusing a field there can pop up the on-screen keyboard, which covers
// the bottom of the form.
const hasMouse = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

// Bring the panel's top into view with one instant jump, and only if it is off
// screen. No smooth-scroll animation, so nothing keeps moving the page while the
// visitor is scrolling down to the submit button.
function revealPanelTop() {
  const top = samplePanel.getBoundingClientRect().top;
  if (top < 0 || top > window.innerHeight * 0.6) {
    window.scrollTo({ top: window.scrollY + top - 16, behavior: "instant" });
  }
}

function openSamplePanel() {
  samplePanel.hidden = false;
  sampleToggle.setAttribute("aria-expanded", "true");
  revealPanelTop();
  if (sampleForm.hidden) formThanks.focus({ preventScroll: true });
  else if (hasMouse) document.getElementById("f-name").focus({ preventScroll: true });
}

function closeSamplePanel() {
  samplePanel.hidden = true;
  sampleToggle.setAttribute("aria-expanded", "false");
  sampleToggle.focus();
}

sampleToggle.addEventListener("click", () => {
  if (samplePanel.hidden) openSamplePanel();
  else closeSamplePanel();
});
sampleClose.addEventListener("click", closeSamplePanel);

// Show the website link field only when they say they have a website
sampleForm.querySelectorAll('input[name="has_website"]').forEach((radio) => {
  radio.addEventListener("change", () => {
    const hasSite = sampleForm.querySelector('input[name="has_website"]:checked').value === "Yes";
    websiteLinkField.hidden = !hasSite;
    if (!hasSite) document.getElementById("f-website").value = "";
  });
});

function showFormError(html) {
  formError.innerHTML = html;
  formError.hidden = false;
}

// Clear the red outline as soon as a field is fixed, and the message once all are
sampleForm.addEventListener("input", (e) => {
  if (e.target.classList.contains("invalid") && e.target.value.trim() && e.target.checkValidity()) {
    e.target.classList.remove("invalid");
    if (!sampleForm.querySelector(".invalid")) formError.hidden = true;
  }
});

sampleForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  formError.hidden = true;

  // Required fields: name and a valid email
  const invalid = [...sampleForm.querySelectorAll("[required]")].filter((field) => {
    const bad = !field.value.trim() || !field.checkValidity();
    field.classList.toggle("invalid", bad);
    return bad;
  });
  if (invalid.length) {
    showFormError("Please add your name and a valid email address so I can reply to you.");
    invalid[0].focus();
    return;
  }

  // Collect the answers; several ticked boxes become one line
  const data = new FormData(sampleForm);
  const payload = {};
  for (const key of new Set(data.keys())) {
    payload[key] = data.getAll(key).map((v) => String(v).trim()).filter(Boolean).join(", ");
  }

  // FormSubmit delivery settings: subject names the sender, replies go to them,
  // and the honeypot field is a browser-side trap, not data worth sending
  payload._subject = "New website request from " + (payload.name || "the website");
  payload._template = "table";
  if (payload.email) payload._replyto = payload.email;
  delete payload._honey;

  submitBtn.disabled = true;
  submitText.textContent = "Sending…";

  // FormSubmit can stall without ever answering (an address that has not been
  // activated yet is one known case). Cap the wait so the visitor gets the
  // error message with the direct email fallback instead of a button stuck
  // on "Sending…" forever.
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 20000);

  try {
    const res = await fetch(FORM_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });
    const result = await res.json().catch(() => ({}));
    if (!res.ok || String(result.success) !== "true") throw new Error(result.message || "Send failed");

    sampleForm.hidden = true;
    samplePanel.querySelectorAll(".sample-head h3, .sample-head p").forEach((el) => (el.hidden = true));
    formThanks.hidden = false;
    formThanks.focus({ preventScroll: true });
    revealPanelTop();
  } catch (err) {
    showFormError(
      'Sorry, your form could not be sent. Please try again, or email me at ' +
      '<a href="mailto:smehdiakhtari@gmail.com">smehdiakhtari@gmail.com</a>.'
    );
  } finally {
    clearTimeout(timeout);
    submitBtn.disabled = false;
    submitText.textContent = "Send my request";
  }
});
