const AppState = {
  theme: 'dark',
  menuOpen: false,
  notifications: [],
  admissionForms: [],
  programs: [],
  filters: {
    search: '',
    category: 'all'
  }
};

/**********
 * UTILITIES
 **********/
function $(selector) {
  return document.querySelector(selector);
}

function $all(selector) {
  return document.querySelectorAll(selector);
}

function createElement(tag, className, text) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (text) el.textContent = text;
  return el;
}

function debounce(fn, delay) {
  let timer;
  return function (...args) {
    clearTimeout(timer);
    timer = setTimeout(() => fn.apply(this, args), delay);
  };
}

/**********
 * THEME SYSTEM
 **********/
function initTheme() {
  const savedTheme = localStorage.getItem('theme');
  if (savedTheme) {
    AppState.theme = savedTheme;
    applyTheme(savedTheme);
  }
}

function toggleTheme() {
  AppState.theme = AppState.theme === 'dark' ? 'light' : 'dark';
  localStorage.setItem('theme', AppState.theme);
  applyTheme(AppState.theme);
}

function applyTheme(theme) {
  document.body.dataset.theme = theme;
}

/**********
 * NAVIGATION
 **********/
function initNavigation() {
  $all('a[data-scroll]').forEach(link => {
    link.addEventListener('click', e => {
      e.preventDefault();
      const target = link.getAttribute('href');
      scrollToSection(target);
    });
  });
}

function scrollToSection(id) {
  const el = document.querySelector(id);
  if (!el) return;
  el.scrollIntoView({ behavior: 'smooth' });
}

/**********
 * BURGER MENU
 **********/
function toggleMenu() {
  AppState.menuOpen = !AppState.menuOpen;
  document.body.classList.toggle('menu-open', AppState.menuOpen);
}

/**********
 * ADMISSION FORM
 **********/
function initAdmissionForm() {
  const form = $('#admissionForm');
  if (!form) return;

  form.addEventListener('submit', e => {
    e.preventDefault();
    const data = new FormData(form);
    const entry = Object.fromEntries(data.entries());

    if (!validateAdmission(entry)) {
      showNotification('Ошибка заполнения формы', 'error');
      return;
    }

    AppState.admissionForms.push(entry);
    saveAdmissions();
    showNotification('Заявка отправлена успешно', 'success');
    form.reset();
  });
}

function validateAdmission(data) {
  if (!data.name || data.name.length < 2) return false;
  if (!data.email || !data.email.includes('@')) return false;
  if (!data.program) return false;
  return true;
}

function saveAdmissions() {
  localStorage.setItem('admissions', JSON.stringify(AppState.admissionForms));
}

/**********
 * PROGRAMS
 **********/
function initPrograms() {
  AppState.programs = [
    { id: 1, name: 'Frontend разработка', category: 'it' },
    { id: 2, name: 'Backend разработка', category: 'it' },
    { id: 3, name: 'UX/UI дизайн', category: 'design' },
    { id: 4, name: 'Data Science', category: 'data' },
    { id: 5, name: 'Кибербезопасность', category: 'security' }
  ];
  renderPrograms();
}

function renderPrograms() {
  const list = $('#programList');
  if (!list) return;
  list.innerHTML = '';

  AppState.programs
    .filter(p => p.name.toLowerCase().includes(AppState.filters.search))
    .forEach(program => {
      const li = createElement('li', 'program-item', program.name);
      list.appendChild(li);
    });
}

function initProgramSearch() {
  const input = $('#searchInput');
  if (!input) return;

  input.addEventListener('input', debounce(e => {
    AppState.filters.search = e.target.value.toLowerCase();
    renderPrograms();
  }, 300));
}

/**********
 * NOTIFICATIONS
 **********/
function showNotification(message, type = 'info') {
  const container = getNotificationContainer();
  const note = createElement('div', notification , $,{type}, message);

  container.appendChild(note);
  setTimeout(() => note.classList.add('show'), 10);
  setTimeout(() => removeNotification(note), 4000);
}

function removeNotification(note) {
  note.classList.remove('show');
  setTimeout(() => note.remove(), 300);
}

function getNotificationContainer() {
  let container = $('#notifications');
  if (!container) {
    container = createElement('div', 'notifications');
    container.id = 'notifications';
    document.body.appendChild(container);
  }
  return container;
}

/**********
 * SCROLL TOP BUTTON
 **********/
function initScrollTop() {
  const btn = $('#scrollTop');
  if (!btn) return;

  window.addEventListener('scroll', () => {
    btn.classList.toggle('visible', window.scrollY > 300);
  });

  btn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

/**********
 * INIT APP
 **********/
document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  initNavigation();
  initAdmissionForm();
  initPrograms();
  initProgramSearch();
  initScrollTop();

  const themeBtn = $('#themeToggle');
  if (themeBtn) themeBtn.addEventListener('click', toggleTheme);

  const menuBtn = $('#menuToggle');
  if (menuBtn) menuBtn.addEventListener('click', toggleMenu);
});