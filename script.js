/* ================================================
   Notey — script.js
   Core app logic: CRUD operations, filtering,
   localStorage persistence, theme toggling.
   ================================================ */

// ──────────────────────────────────────────────
// DOM References
// ──────────────────────────────────────────────
const taskForm       = document.getElementById('task-form');
const taskInput      = document.getElementById('task-input');
const taskList       = document.getElementById('task-list');
const taskCounter    = document.getElementById('task-counter');
const clearBtn       = document.getElementById('clear-completed');
const themeToggle    = document.getElementById('theme-toggle');
const emptyState     = document.getElementById('empty-state');
const filterBtns     = document.querySelectorAll('.filters__btn');

// ──────────────────────────────────────────────
// State
// ──────────────────────────────────────────────
let tasks        = [];           // Array of task objects
let activeFilter = 'all';        // Current filter: 'all' | 'pending' | 'completed'

// ──────────────────────────────────────────────
// LocalStorage Keys
// ──────────────────────────────────────────────
const STORAGE_KEY_TASKS = 'notey_tasks';
const STORAGE_KEY_THEME = 'notey_theme';

// ──────────────────────────────────────────────
// Utility: Generate unique ID
// ──────────────────────────────────────────────
function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).substring(2, 7);
}

// ──────────────────────────────────────────────
// LocalStorage Helpers
// ──────────────────────────────────────────────

/** Save tasks array to localStorage */
function saveTasks() {
  localStorage.setItem(STORAGE_KEY_TASKS, JSON.stringify(tasks));
}

/** Load tasks from localStorage (or empty array) */
function loadTasks() {
  try {
    const data = localStorage.getItem(STORAGE_KEY_TASKS);
    tasks = data ? JSON.parse(data) : [];
  } catch {
    tasks = [];
  }
}

/** Save chosen theme to localStorage */
function saveTheme(theme) {
  localStorage.setItem(STORAGE_KEY_THEME, theme);
}

/** Load theme preference or fall back to system preference */
function loadTheme() {
  const saved = localStorage.getItem(STORAGE_KEY_THEME);
  if (saved) return saved;
  // Respect OS preference if nothing saved
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

// ──────────────────────────────────────────────
// Theme Toggle
// ──────────────────────────────────────────────

function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  saveTheme(theme);
}

themeToggle.addEventListener('click', () => {
  const current = document.documentElement.getAttribute('data-theme');
  applyTheme(current === 'dark' ? 'light' : 'dark');
});

// ──────────────────────────────────────────────
// Render Helpers
// ──────────────────────────────────────────────

/** Return the subset of tasks matching the active filter */
function getFilteredTasks() {
  if (activeFilter === 'pending')   return tasks.filter(t => !t.completed);
  if (activeFilter === 'completed') return tasks.filter(t => t.completed);
  return tasks; // 'all'
}

/** Update the "X tasks left" counter and clear-completed button state */
function updateCounter() {
  const pending = tasks.filter(t => !t.completed).length;
  taskCounter.textContent = `${pending} task${pending !== 1 ? 's' : ''} left`;

  const hasCompleted = tasks.some(t => t.completed);
  clearBtn.disabled = !hasCompleted;
}

/** Show or hide the empty-state illustration */
function updateEmptyState() {
  const filtered = getFilteredTasks();
  emptyState.classList.toggle('empty-state--hidden', filtered.length > 0);
}

// ──────────────────────────────────────────────
// Create Task DOM Element
// ──────────────────────────────────────────────

/**
 * Build a <li> element for a single task.
 * @param {Object} task - { id, text, completed }
 * @returns {HTMLLIElement}
 */
function createTaskElement(task) {
  const li = document.createElement('li');
  li.className = `task-item${task.completed ? ' task-item--completed' : ''}`;
  li.dataset.id = task.id;

  // ---- Checkbox ----
  const checkbox = document.createElement('input');
  checkbox.type = 'checkbox';
  checkbox.className = 'task-item__checkbox';
  checkbox.checked = task.completed;
  checkbox.setAttribute('aria-label', `Mark "${task.text}" as ${task.completed ? 'pending' : 'completed'}`);
  checkbox.addEventListener('change', () => toggleTask(task.id));

  // ---- Text span ----
  const span = document.createElement('span');
  span.className = 'task-item__text';
  span.textContent = task.text;

  // ---- Actions container ----
  const actions = document.createElement('div');
  actions.className = 'task-item__actions';

  // Edit button
  const editBtn = document.createElement('button');
  editBtn.className = 'task-item__btn task-item__btn--edit';
  editBtn.title = 'Edit task';
  editBtn.setAttribute('aria-label', `Edit "${task.text}"`);
  editBtn.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>`;
  editBtn.addEventListener('click', () => startEditing(task.id));

  // Delete button
  const deleteBtn = document.createElement('button');
  deleteBtn.className = 'task-item__btn task-item__btn--delete';
  deleteBtn.title = 'Delete task';
  deleteBtn.setAttribute('aria-label', `Delete "${task.text}"`);
  deleteBtn.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6l-2 14H7L5 6"></path><path d="M10 11v6"></path><path d="M14 11v6"></path><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"></path></svg>`;
  deleteBtn.addEventListener('click', () => deleteTask(task.id));

  actions.append(editBtn, deleteBtn);
  li.append(checkbox, span, actions);
  return li;
}

// ──────────────────────────────────────────────
// Full Re-render
// ──────────────────────────────────────────────

/** Clear the list and re-render all visible tasks */
function renderTasks() {
  taskList.innerHTML = '';
  const filtered = getFilteredTasks();

  filtered.forEach(task => {
    taskList.appendChild(createTaskElement(task));
  });

  updateCounter();
  updateEmptyState();
}

// ──────────────────────────────────────────────
// CRUD Operations
// ──────────────────────────────────────────────

/** Add a new task */
function addTask(text) {
  const task = {
    id: generateId(),
    text: text.trim(),
    completed: false,
  };
  tasks.unshift(task); // Newest first
  saveTasks();
  renderTasks();
}

/** Toggle a task's completed state */
function toggleTask(id) {
  const task = tasks.find(t => t.id === id);
  if (!task) return;
  task.completed = !task.completed;
  saveTasks();
  renderTasks();
}

/** Delete a task with exit animation */
function deleteTask(id) {
  const li = taskList.querySelector(`[data-id="${id}"]`);
  if (li) {
    li.classList.add('task-item--removing');
    li.addEventListener('animationend', () => {
      tasks = tasks.filter(t => t.id !== id);
      saveTasks();
      renderTasks();
    }, { once: true });
  } else {
    tasks = tasks.filter(t => t.id !== id);
    saveTasks();
    renderTasks();
  }
}

/** Enter edit mode for a task */
function startEditing(id) {
  const task = tasks.find(t => t.id === id);
  const li = taskList.querySelector(`[data-id="${id}"]`);
  if (!task || !li) return;

  const span = li.querySelector('.task-item__text');
  const actions = li.querySelector('.task-item__actions');

  // Replace text span with an input
  const input = document.createElement('input');
  input.type = 'text';
  input.className = 'task-item__edit-input';
  input.value = task.text;
  input.maxLength = 200;
  input.setAttribute('aria-label', 'Edit task text');
  span.replaceWith(input);
  input.focus();
  input.select();

  // Replace action buttons with a save button
  actions.innerHTML = '';
  const saveBtn = document.createElement('button');
  saveBtn.className = 'task-item__btn task-item__btn--save';
  saveBtn.title = 'Save';
  saveBtn.setAttribute('aria-label', 'Save edit');
  saveBtn.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>`;

  /** Commit the edit */
  function commitEdit() {
    const newText = input.value.trim();
    if (newText && newText !== task.text) {
      task.text = newText;
      saveTasks();
    }
    renderTasks(); // Re-render to exit edit mode
  }

  saveBtn.addEventListener('click', commitEdit);
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter')  commitEdit();
    if (e.key === 'Escape') renderTasks(); // Cancel
  });
  input.addEventListener('blur', commitEdit);

  actions.appendChild(saveBtn);

  // Force actions visible while editing
  actions.style.opacity = '1';
}

/** Clear all completed tasks */
function clearCompleted() {
  // Animate out completed items
  const completedItems = taskList.querySelectorAll('.task-item--completed');
  if (completedItems.length === 0) return;

  let remaining = completedItems.length;
  completedItems.forEach(li => {
    li.classList.add('task-item--removing');
    li.addEventListener('animationend', () => {
      remaining--;
      if (remaining === 0) {
        tasks = tasks.filter(t => !t.completed);
        saveTasks();
        renderTasks();
      }
    }, { once: true });
  });
}

// ──────────────────────────────────────────────
// Event Listeners
// ──────────────────────────────────────────────

// Submit form → add task
taskForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const text = taskInput.value.trim();
  if (!text) {
    // Shake animation for empty input
    taskForm.classList.add('task-form--shake');
    taskForm.addEventListener('animationend', () => {
      taskForm.classList.remove('task-form--shake');
    }, { once: true });
    taskInput.focus();
    return;
  }
  addTask(text);
  taskInput.value = '';
  taskInput.focus();
});

// Filter buttons
filterBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    activeFilter = btn.dataset.filter;
    filterBtns.forEach(b => {
      b.classList.remove('filters__btn--active');
      b.setAttribute('aria-selected', 'false');
    });
    btn.classList.add('filters__btn--active');
    btn.setAttribute('aria-selected', 'true');
    renderTasks();
  });
});

// Clear completed button
clearBtn.addEventListener('click', clearCompleted);

// ──────────────────────────────────────────────
// Initialization
// ──────────────────────────────────────────────
(function init() {
  // Apply saved theme
  applyTheme(loadTheme());

  // Load tasks from storage and render
  loadTasks();
  renderTasks();

  // Focus the input after load
  taskInput.focus();
})();
