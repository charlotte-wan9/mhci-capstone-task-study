import { SOPS, TASK_GROUPS } from './sop-data.js';

// ── State ──────────────────────────────────────────────────────────────────

function freshSopSequence(taskId) {
  return JSON.parse(JSON.stringify(TASK_GROUPS[taskId].sopSequence));
}

const state = {
  currentSopId: 'identify-caller',
  completedSteps: {},
  mode: 'ambient', // 'ambient' | 'automated'
  scratched: new Set(), // taskIds the assistant (or specialist) has scratched
  _flashTaskIds: [],
  sections: {
    completed: [],
    active: [
      { taskId: 'security-verification', sopSequence: freshSopSequence('security-verification') }
    ],
    pending: []
  }
};

// ── Utilities ──────────────────────────────────────────────────────────────

function esc(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function closeModals() {
  document.querySelectorAll('.task-modal, .add-task-modal, .modal-overlay').forEach(el => el.remove());
}

function getBreadcrumbTask(sopId) {
  for (const activeTask of state.sections.active) {
    for (const slot of activeTask.sopSequence) {
      if (slot.established && slot.sopId === sopId) {
        return TASK_GROUPS[activeTask.taskId].title;
      }
    }
  }
  const sop = SOPS[sopId];
  if (sop && sop.taskGroupId && TASK_GROUPS[sop.taskGroupId]) {
    return TASK_GROUPS[sop.taskGroupId].title;
  }
  return '';
}

// ── SOP Rendering ──────────────────────────────────────────────────────────

function renderSOP(sopId) {
  const sop = SOPS[sopId];
  if (!sop) return;

  const completedSet = state.completedSteps[sopId] || new Set();
  let html = '';

  html += `<h1 class="page-title">${esc(sop.title)}</h1>`;
  html += `<p class="page-desc">${esc(sop.purpose)}</p>`;
  html += `<p class="page-desc">${esc(sop.scope)}</p>`;
  html += `<hr class="divider">`;

  for (const caution of (sop.cautions || [])) {
    html += `<div class="caution-box">
      <span class="caution-label">${esc(caution.type)}</span>
      <span class="caution-text">${esc(caution.text)}</span>
    </div>`;
  }

  html += `<p class="content-section-label">Procedure</p>`;
  html += `<div class="steps">`;

  for (const step of sop.procedure) {
    const done = completedSet.has(step.step);
    const navButtons = step.navButtons || [];
    const doneClass = done ? ' completed' : '';

    html += `<div class="step-row">`;
    html += `<div class="step-num${doneClass}" data-step="${step.step}" data-sop="${sopId}">${step.step}</div>`;

    if (navButtons.length > 0) {
      html += `<div style="flex:1;padding-top:12px;">`;
      html += `<p class="step-text${doneClass}" style="margin-bottom:16px;">${esc(step.text)}</p>`;
      html += `<div class="action-buttons">`;
      for (const btn of navButtons) {
        if (btn.type === 'sop') {
          html += `<div class="action-btn nav-btn" data-sop-id="${esc(btn.sopId)}">
            <span class="material-symbols-outlined">article</span>
            <span class="btn-label">${esc(btn.label)}</span>
            <span class="material-symbols-outlined">arrow_forward</span>
          </div>`;
        } else if (btn.type === 'end-call') {
          html += `<div class="action-btn end-call-btn">
            <span class="material-symbols-outlined">call_end</span>
            <span class="btn-label">${esc(btn.label)}</span>
          </div>`;
        }
      }
      html += `</div></div>`;
    } else {
      html += `<p class="step-text${doneClass}">${esc(step.text)}</p>`;
    }
    html += `</div>`;
  }

  html += `</div>`;

  const defs = sop.definitions || {};
  if (Object.keys(defs).length > 0) {
    html += `<hr class="divider">`;
    html += `<p class="content-section-label">Definitions</p>`;
    html += `<div class="definitions">`;
    for (const [term, def] of Object.entries(defs)) {
      html += `<div class="definition-row">
        <span class="def-term">${esc(term)}</span>
        <span class="def-desc">${esc(def)}</span>
      </div>`;
    }
    html += `</div>`;
  }

  document.getElementById('main-content').innerHTML = html;
}

function updateBreadcrumb(sopId) {
  const sop = SOPS[sopId];
  if (!sop) return;
  const taskTitle = getBreadcrumbTask(sopId);
  document.getElementById('breadcrumb-task').textContent = taskTitle;
  document.getElementById('breadcrumb-sop').textContent = sop.title;
  document.getElementById('breadcrumb-sep').style.display = '';
}

// ── Sidebar Rendering ──────────────────────────────────────────────────────

function renderSidebar() {
  renderCompletedSection();
  renderActiveSection();
  renderPendingSection();

  // One-shot flash highlight for freshly surfaced tasks (active + pending)
  if (state._flashTaskIds.length) {
    document.querySelectorAll('.flash').forEach(el => {
      el.addEventListener('animationend', () => el.classList.remove('flash'), { once: true });
    });
    state._flashTaskIds = [];
  }
}

function renderCompletedSection() {
  const container = document.getElementById('completed-list');
  if (state.sections.completed.length === 0) {
    container.innerHTML = `<p class="section-empty">No Completed Task Yet</p>`;
    return;
  }
  let html = '<div class="task-list">';
  for (const task of state.sections.completed) {
    const group = TASK_GROUPS[task.taskId];
    html += `<div class="task-row">
      <div class="task-bullet">
        <span class="material-symbols-outlined" style="color:var(--neutral-500);font-size:20px;">check_circle</span>
      </div>
      <div class="task-item style-outlined" style="opacity:0.6;">
        <span class="task-item-label">${esc(group.title)}</span>
        <span class="material-symbols-outlined" style="color:var(--neutral-700);font-size:20px;">assignment_late</span>
      </div>
    </div>`;
  }
  html += '</div>';
  container.innerHTML = html;
}

function renderActiveSection() {
  const container = document.getElementById('active-task-list');
  let html = '';

  state.sections.active.forEach((activeTask, idx) => {
    const group = TASK_GROUPS[activeTask.taskId];
    const scratchedClass = state.scratched.has(activeTask.taskId) ? ' scratched' : '';
    const flashClass = state._flashTaskIds.includes(activeTask.taskId) ? ' flash' : '';
    html += `<div class="task-group${scratchedClass}${flashClass}" draggable="true" data-idx="${idx}" data-task-id="${activeTask.taskId}">`;

    // Task card
    html += `<div class="task-row task-card-row">
      <div class="task-bullet">
        <span class="drag-handle material-symbols-outlined">drag_indicator</span>
        <span class="task-bullet-num">${idx + 1}</span>
      </div>
      <div class="task-item style-outlined task-card" data-task-id="${activeTask.taskId}">
        <span class="task-item-label">${esc(group.title)}</span>
        <span class="material-symbols-outlined" style="color:var(--neutral-700);font-size:20px;">assignment_late</span>
      </div>
    </div>`;

    // SOP slots
    for (const slot of activeTask.sopSequence) {
      if (slot.established) {
        const isActive = slot.sopId === state.currentSopId;
        const styleClass = isActive ? 'style-active' : 'style-outlined sop-link';
        const sopTitle = SOPS[slot.sopId] ? SOPS[slot.sopId].title : slot.sopId;
        html += `<div class="task-row">
          <div class="task-bullet"></div>
          <div class="task-item ${styleClass}" ${!isActive ? `data-sop-id="${slot.sopId}"` : ''}>
            <span class="task-item-label">${esc(sopTitle)}</span>
            <span class="material-symbols-outlined" style="${isActive ? '' : 'color:var(--neutral-700);'}font-size:20px;">article</span>
          </div>
        </div>`;
      } else {
        html += `<div class="task-row">
          <div class="task-bullet"></div>
          <div class="task-item style-dashed">
            <span class="task-item-label">${esc(slot.label)}</span>
            <span class="material-symbols-outlined" style="color:var(--neutral-700);font-size:20px;">article</span>
          </div>
        </div>`;
      }
    }

    html += `</div>`;
  });

  container.innerHTML = html;
  setupDragHandlers();
}

function renderPendingSection() {
  const container = document.getElementById('pending-list');
  if (state.sections.pending.length === 0) {
    container.innerHTML = `<p class="section-empty" style="padding:40px 0;">No Pending Tasks</p>`;
    return;
  }
  let html = '';
  for (const taskId of state.sections.pending) {
    const group = TASK_GROUPS[taskId];
    const isScratched = state.scratched.has(taskId);
    const flashClass = state._flashTaskIds.includes(taskId) ? ' flash' : '';
    const wrapClass = isScratched ? ' scratched' : '';
    html += `<div class="task-group${wrapClass}" data-task-id="${taskId}">
      <div class="task-row">
      <div class="pending-bullet">
        ${isScratched
          ? `<span class="material-symbols-outlined" style="font-size:20px;color:var(--neutral-500);">block</span>`
          : `<span class="material-symbols-outlined add-pending-btn" data-add-task-id="${taskId}" style="font-size:20px;cursor:pointer;">add</span>`}
      </div>
      <div class="task-item style-outlined${flashClass} task-card" data-task-id="${taskId}">
        <span class="task-item-label">${esc(group.title)}</span>
        <span class="material-symbols-outlined" style="color:var(--neutral-700);font-size:20px;">assignment_late</span>
      </div>
      </div>
    </div>`;
  }
  container.innerHTML = html;
}

// ── Navigation ─────────────────────────────────────────────────────────────

function navigateTo(sopId) {
  if (!SOPS[sopId]) return;
  state.currentSopId = sopId;
  establishSOP(sopId);
  renderSOP(sopId);
  updateBreadcrumb(sopId);
  renderActiveSection();
}

function establishSOP(sopId) {
  for (const activeTask of state.sections.active) {
    for (const slot of activeTask.sopSequence) {
      if (!slot.established && slot.options && slot.options.includes(sopId)) {
        slot.established = true;
        slot.sopId = sopId;
        return;
      }
    }
  }
}

// ── Step Interactions ──────────────────────────────────────────────────────

function toggleStep(sopId, stepNum) {
  if (!state.completedSteps[sopId]) state.completedSteps[sopId] = new Set();
  const set = state.completedSteps[sopId];
  if (set.has(stepNum)) {
    set.delete(stepNum);
  } else {
    set.add(stepNum);
  }
  rerenderSteps(sopId);
}

function bulkCompleteBelow(sopId, stepNum) {
  if (!state.completedSteps[sopId]) state.completedSteps[sopId] = new Set();
  const set = state.completedSteps[sopId];
  const sop = SOPS[sopId];
  for (const step of sop.procedure) {
    if (step.step > stepNum) set.add(step.step);
  }
  rerenderSteps(sopId);
}

function rerenderSteps(sopId) {
  const sop = SOPS[sopId];
  if (!sop || sopId !== state.currentSopId) return;
  const completedSet = state.completedSteps[sopId] || new Set();

  document.querySelectorAll(`.step-num[data-sop="${sopId}"]`).forEach(el => {
    const stepNum = parseInt(el.dataset.step);
    const done = completedSet.has(stepNum);
    el.classList.toggle('completed', done);
    const row = el.closest('.step-row');
    if (row) {
      const textEl = row.querySelector('.step-text');
      if (textEl) textEl.classList.toggle('completed', done);
    }
  });
}

// ── Task Management ────────────────────────────────────────────────────────

function completeTask(taskId) {
  const idx = state.sections.active.findIndex(t => t.taskId === taskId);
  if (idx === -1) return;
  const [task] = state.sections.active.splice(idx, 1);
  state.sections.completed.push({ taskId: task.taskId });

  // If current SOP belongs to this task, navigate to first available SOP
  const wasViewing = task.sopSequence.some(slot => slot.established && slot.sopId === state.currentSopId);
  if (wasViewing) navigateToFirstAvailable();

  closeModals();
  renderSidebar();
}

// The assistant adds a task to Pending (used by both modes' scripted beats).
function addToPending(taskId, { after = null } = {}) {
  if (state.sections.pending.includes(taskId)) return;
  if (state.sections.active.some(t => t.taskId === taskId)) return;
  const afterIdx = after ? state.sections.pending.indexOf(after) : -1;
  if (afterIdx !== -1) {
    state.sections.pending.splice(afterIdx + 1, 0, taskId);
  } else {
    state.sections.pending.push(taskId);
  }
  if (!state._flashTaskIds.includes(taskId)) state._flashTaskIds.push(taskId);
  renderSidebar();
  scrollTaskIntoView(taskId);
}

// Scroll the sidebar so the task that just changed is centered and obvious.
function scrollTaskIntoView(taskId) {
  requestAnimationFrame(() => {
    const el = document.querySelector(`.task-group[data-task-id="${CSS.escape(taskId)}"]`);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
  });
}

// One scripted beat: the assistant surfaces a task into Pending. In automated
// mode it then moves to Active on its own; in ambient mode the specialist must.
const AUTO_PROMOTE_DELAY = 800;
function aiSurface(taskId, { after = null } = {}) {
  addToPending(taskId, { after });
  if (state.mode === 'automated') {
    setTimeout(() => {
      if (state.sections.pending.includes(taskId)) surfaceTask(taskId, { after });
    }, AUTO_PROMOTE_DELAY);
  }
}

// Adding a task to Active never changes the open SOP — it only scrolls the
// sidebar to the new task so the change is visible.
function surfaceTask(taskId, { after = null } = {}) {
  const pendingIdx = state.sections.pending.indexOf(taskId);
  if (pendingIdx !== -1) state.sections.pending.splice(pendingIdx, 1);

  const alreadyActive = state.sections.active.some(t => t.taskId === taskId);
  if (!alreadyActive) {
    const entry = { taskId, sopSequence: freshSopSequence(taskId) };
    const afterIdx = after ? state.sections.active.findIndex(t => t.taskId === after) : -1;
    if (afterIdx !== -1) {
      state.sections.active.splice(afterIdx + 1, 0, entry);
    } else {
      state.sections.active.push(entry);
    }
    if (!state._flashTaskIds.includes(taskId)) state._flashTaskIds.push(taskId);
  }

  closeModals();
  renderSidebar();
  scrollTaskIntoView(taskId);
}

// Scratch works whether the task is Active or still Pending.
function scratchTask(taskId) {
  const task = state.sections.active.find(t => t.taskId === taskId);
  const inPending = state.sections.pending.includes(taskId);
  if (!task && !inPending) return;
  state.scratched.add(taskId);

  // If the scratched task owns the current SOP, move the view elsewhere
  const wasViewing = task && task.sopSequence.some(slot => slot.established && slot.sopId === state.currentSopId);

  closeModals();
  renderSidebar();
  if (wasViewing) navigateToFirstAvailable();
  scrollTaskIntoView(taskId);
}

function restoreTask(taskId) {
  state.scratched.delete(taskId);
  closeModals();
  renderSidebar();
  scrollTaskIntoView(taskId);
}

function navigateToFirstAvailable() {
  for (const activeTask of state.sections.active) {
    if (state.scratched.has(activeTask.taskId)) continue;
    for (const slot of activeTask.sopSequence) {
      if (slot.established && slot.sopId) {
        navigateTo(slot.sopId);
        return;
      }
    }
  }
  document.getElementById('main-content').innerHTML = '<p class="page-desc" style="margin-top:32px;">Select a task from the sidebar to get started.</p>';
  document.getElementById('breadcrumb-task').textContent = '';
  document.getElementById('breadcrumb-sop').textContent = '';
  document.getElementById('breadcrumb-sep').style.display = 'none';
}

// ── Task Action Modal ──────────────────────────────────────────────────────

function showTaskActionModal(taskId, anchorEl) {
  closeModals();
  const rect = anchorEl.getBoundingClientRect();

  const overlay = document.createElement('div');
  overlay.className = 'modal-overlay';
  document.body.appendChild(overlay);

  const isScratched = state.scratched.has(taskId);
  const isActive = state.sections.active.some(t => t.taskId === taskId);

  const modal = document.createElement('div');
  modal.className = 'task-modal';
  modal.style.top = `${rect.bottom + window.scrollY + 8}px`;
  modal.style.left = `${rect.left + window.scrollX}px`;
  modal.innerHTML = isScratched ? `
    <button class="modal-btn filled" data-action="restore" data-task-id="${taskId}">Restore</button>
  ` : `
    <button class="modal-btn outlined" data-action="scratch" data-task-id="${taskId}">Dismiss</button>
    ${isActive ? `<button class="modal-btn filled" data-action="complete" data-task-id="${taskId}">Mark as Completed</button>` : ''}
  `;
  document.body.appendChild(modal);

  overlay.addEventListener('click', closeModals);
}

// ── Add Task Modal ─────────────────────────────────────────────────────────

function openAddTaskModal() {
  closeModals();

  const overlay = document.createElement('div');
  overlay.className = 'modal-overlay';
  document.body.appendChild(overlay);

  const modal = document.createElement('div');
  modal.className = 'add-task-modal';
  modal.innerHTML = `
    <p class="section-label" style="margin-bottom:16px;">Add Task</p>
    <input type="text" id="task-search-input" class="task-search-input" placeholder="Search tasks...">
    <div id="task-search-results" class="task-search-results"></div>
  `;
  document.body.appendChild(modal);

  const input = modal.querySelector('#task-search-input');
  input.focus();
  input.addEventListener('input', () => filterTaskResults(input.value));
  filterTaskResults('');

  overlay.addEventListener('click', closeModals);
}

function filterTaskResults(query) {
  const container = document.getElementById('task-search-results');
  if (!container) return;
  const q = query.toLowerCase();
  const activeIds = new Set(state.sections.active.map(t => t.taskId));
  const completedIds = new Set(state.sections.completed.map(t => t.taskId));

  let html = '';
  for (const [id, group] of Object.entries(TASK_GROUPS)) {
    if (q && !group.title.toLowerCase().includes(q)) continue;
    const isActive = activeIds.has(id);
    const isCompleted = completedIds.has(id);
    const disabled = isActive || isCompleted;
    html += `<div class="task-result-item${disabled ? ' disabled' : ''}" ${!disabled ? `data-add-task-id="${id}"` : ''}>
      <span>${esc(group.title)}</span>
      ${isActive ? '<span class="task-result-badge">Active</span>' : ''}
      ${isCompleted ? '<span class="task-result-badge">Completed</span>' : ''}
    </div>`;
  }
  if (!html) html = '<div class="task-result-empty">No tasks found</div>';
  container.innerHTML = html;
}

// ── Search SOP ─────────────────────────────────────────────────────────────

function setupSearch() {
  const input = document.getElementById('sop-search');
  const dropdown = document.getElementById('search-dropdown');

  input.addEventListener('input', () => {
    const q = input.value.trim().toLowerCase();
    if (!q) { dropdown.classList.remove('visible'); return; }

    const matches = Object.values(SOPS).filter(s => s.title.toLowerCase().includes(q));
    if (matches.length === 0) {
      dropdown.innerHTML = '<div class="search-result-item" style="color:var(--neutral-700);">No results</div>';
    } else {
      dropdown.innerHTML = matches.map(s =>
        `<div class="search-result-item" data-sop-id="${s.id}">${esc(s.title)}</div>`
      ).join('');
    }
    dropdown.classList.add('visible');
  });

  input.addEventListener('blur', () => {
    setTimeout(() => dropdown.classList.remove('visible'), 150);
  });

  dropdown.addEventListener('click', (e) => {
    const item = e.target.closest('[data-sop-id]');
    if (item) {
      navigateTo(item.dataset.sopId);
      input.value = '';
      dropdown.classList.remove('visible');
    }
  });
}

// ── Drag to Reorder ────────────────────────────────────────────────────────

let dragSrcIdx = null;

function setupDragHandlers() {
  const container = document.getElementById('active-task-list');

  container.addEventListener('dragstart', (e) => {
    const group = e.target.closest('.task-group');
    if (!group) return;
    dragSrcIdx = parseInt(group.dataset.idx);
    group.classList.add('dragging');
    e.dataTransfer.effectAllowed = 'move';
  });

  container.addEventListener('dragend', (e) => {
    document.querySelectorAll('.task-group').forEach(g => {
      g.classList.remove('dragging', 'drag-over');
    });
    dragSrcIdx = null;
  });

  container.addEventListener('dragover', (e) => {
    e.preventDefault();
    const group = e.target.closest('.task-group');
    if (!group) return;
    document.querySelectorAll('.task-group').forEach(g => g.classList.remove('drag-over'));
    if (parseInt(group.dataset.idx) !== dragSrcIdx) {
      group.classList.add('drag-over');
    }
  });

  container.addEventListener('dragleave', (e) => {
    const group = e.target.closest('.task-group');
    if (group) group.classList.remove('drag-over');
  });

  container.addEventListener('drop', (e) => {
    e.preventDefault();
    const group = e.target.closest('.task-group');
    if (!group || dragSrcIdx === null) return;
    const dropIdx = parseInt(group.dataset.idx);
    if (dropIdx !== dragSrcIdx) {
      const active = state.sections.active;
      const [removed] = active.splice(dragSrcIdx, 1);
      active.splice(dropIdx, 0, removed);
      renderActiveSection();
    }
    dragSrcIdx = null;
  });
}

// ── Event Delegation ───────────────────────────────────────────────────────

let pendingClickData = null;

document.addEventListener('click', (e) => {
  // Step number toggle
  const stepNumEl = e.target.closest('.step-num');
  if (stepNumEl) {
    const sopId = stepNumEl.dataset.sop;
    const step = parseInt(stepNumEl.dataset.step);
    const wasCompleted = (state.completedSteps[sopId] || new Set()).has(step);
    pendingClickData = { sopId, step, wasCompleted };
    toggleStep(sopId, step);
    return;
  }
  pendingClickData = null;

  // Nav button (SOP link)
  const navBtn = e.target.closest('.nav-btn');
  if (navBtn) {
    navigateTo(navBtn.dataset.sopId);
    return;
  }

  // Established SOP card in sidebar
  const sopLink = e.target.closest('.sop-link[data-sop-id]');
  if (sopLink) {
    navigateTo(sopLink.dataset.sopId);
    return;
  }

  // Task card in active section
  const taskCard = e.target.closest('.task-card[data-task-id]');
  if (taskCard) {
    showTaskActionModal(taskCard.dataset.taskId, taskCard);
    return;
  }

  // Modal action buttons
  const modalBtn = e.target.closest('.modal-btn[data-action]');
  if (modalBtn) {
    const action = modalBtn.dataset.action;
    const taskId = modalBtn.dataset.taskId;
    if (action === 'complete') completeTask(taskId);
    else if (action === 'scratch') scratchTask(taskId);
    else if (action === 'restore') restoreTask(taskId);
    return;
  }

  // Pending add button
  const addPending = e.target.closest('[data-add-task-id]');
  if (addPending) {
    surfaceTask(addPending.dataset.addTaskId);
    return;
  }

  // Add task modal list item
  const taskResultItem = e.target.closest('.task-result-item:not(.disabled)');
  if (taskResultItem && taskResultItem.dataset.addTaskId) {
    surfaceTask(taskResultItem.dataset.addTaskId);
    return;
  }
});

document.addEventListener('dblclick', (e) => {
  const stepNumEl = e.target.closest('.step-num');
  if (stepNumEl && pendingClickData) {
    const { sopId, step, wasCompleted } = pendingClickData;
    if (wasCompleted && sopId === stepNumEl.dataset.sop && step === parseInt(stepNumEl.dataset.step)) {
      bulkCompleteBelow(sopId, step);
    }
    pendingClickData = null;
  }
});

// Add task button in active section header
document.getElementById('add-task-btn').addEventListener('click', openAddTaskModal);

// ── Assistant scripted sequence ─────────────────────────────────────────────

// The assistant listens to the call and surfaces tasks into Pending on each cue.
// In ambient mode they wait in Pending for the specialist to promote them; in
// automated mode the assistant promotes them to Active itself. Each entry = one
// click of the trigger button, fired on the facilitator's cue.
const SCRIPT = [
  // 1. Caller says they want to add a vehicle and a driver
  () => {
    aiSurface('add-vehicle');
    aiSurface('add-driver');
  },
  // 2. Garaging address differs → surface the address change. In automated mode
  //    the assistant then defers the driver by dismissing it (after the add
  //    settles); in ambient mode the specialist dismisses it themselves.
  () => {
    aiSurface('update-address', { after: 'add-vehicle' });
    if (state.mode === 'automated') {
      setTimeout(() => scratchTask('add-driver'), AUTO_PROMOTE_DELAY + 500);
    }
  },
];

let scriptStep = 0;

function fireNext() {
  if (scriptStep < SCRIPT.length) {
    SCRIPT[scriptStep++]();
    updateTriggerButton();
  }
}

function updateTriggerButton() {
  const btn = document.getElementById('trigger-btn');
  btn.style.display = 'flex'; // the assistant listens in both modes
  const done = scriptStep >= SCRIPT.length;
  btn.disabled = done;
  btn.querySelector('.trigger-label').textContent = done ? 'Call complete' : 'Next';
  btn.querySelector('.trigger-arrow').style.display = done ? 'none' : '';
}

document.getElementById('trigger-btn').addEventListener('click', fireNext);

// ── Mode toggle ─────────────────────────────────────────────────────────────

function setMode(mode) {
  if (mode === state.mode) return;
  state.mode = mode;
  document.querySelectorAll('.mode-option').forEach(b =>
    b.classList.toggle('active', b.dataset.mode === mode)
  );
  // Switching modes does NOT reset the board — it only changes how future
  // surfaced tasks behave. Refresh the page for a clean start.
}

document.getElementById('mode-toggle').addEventListener('click', (e) => {
  const opt = e.target.closest('.mode-option');
  if (opt) setMode(opt.dataset.mode);
});

// ── Init ───────────────────────────────────────────────────────────────────

setupSearch();
renderSidebar();
renderSOP(state.currentSopId);
updateBreadcrumb(state.currentSopId);
updateTriggerButton();
