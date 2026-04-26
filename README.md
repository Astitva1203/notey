# ✅ Notey — Minimal To-Do List

A clean, minimal, and responsive to-do list web app built with **vanilla HTML, CSS, and JavaScript**. All data persists in your browser's `localStorage` — no server, no frameworks, no dependencies.

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=flat&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=flat&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=flat&logo=javascript&logoColor=black)

---

## ✨ Features

| Feature | Description |
|---|---|
| ✏️ **Add tasks** | Type and press Enter or click the + button |
| ✅ **Complete tasks** | Toggle the checkbox to mark done |
| 🗑️ **Delete tasks** | Hover a task and click the trash icon |
| ✍️ **Edit tasks** | Click the pencil icon to rename inline |
| 🔍 **Filter** | View All / Pending / Completed |
| 💾 **Persistent storage** | Tasks survive page refresh via `localStorage` |
| 🌗 **Dark / Light mode** | Toggle in the header; preference is saved |
| 📊 **Task counter** | See how many tasks are left at a glance |
| 🧹 **Clear completed** | Remove all done tasks in one click |
| ⌨️ **Keyboard support** | Press Enter to add, Escape to cancel edit |
| 📱 **Responsive** | Mobile-first design that scales to desktop |
| 🎬 **Smooth animations** | Slide-in, slide-out, and shake micro-animations |

---

## 📂 Folder Structure

```
Notey/
├── index.html      # App shell and semantic markup
├── style.css       # Design system (light/dark, responsive)
├── script.js       # Core logic, CRUD, localStorage, theme
└── README.md       # This file
```

---

## 🚀 Getting Started

### Option 1 — Open directly
Just double-click `index.html` in your file explorer. It works in any modern browser with zero setup.

### Option 2 — Local dev server (optional)
If you prefer live-reload during development:

```bash
# Using VS Code Live Server extension
# → Right-click index.html → "Open with Live Server"

# Or using npx
npx serve .

# Or using Python
python -m http.server 3000
```

Then open `http://localhost:3000` in your browser.

---

## 🛠️ Tech Stack

- **HTML5** — Semantic elements, ARIA attributes
- **CSS3** — Custom properties, animations, media queries
- **Vanilla JavaScript** — No frameworks, no build step
- **localStorage** — Client-side data persistence

---

## 📸 Screenshots

> Open the app and toggle between light and dark mode to see both themes!

---

## 📄 License

This project is open-source under the [MIT License](LICENSE).

---

> Made with ☕ and vanilla JS.
