import { SOPS, TASK_GROUPS } from './sop-data.js';

// ── State ──────────────────────────────────────────────────────────────────

function freshSopSequence(taskId) {
  return JSON.parse(JSON.stringify(TASK_GROUPS[taskId].sopSequence));
}

const state = {
  currentSopId: 'identify-caller',
  completedSteps: {},
  mode: 'ambient', // 'ambient' | 'automated'
  scratched: new Set(), // taskIds dismissed (in place, can be restored)
  completedTasks: new Set(), // taskIds marked complete (in place, green)
  completedSops: new Set(), // sopIds marked complete (in place, green)
  taskCascadedSops: {}, // taskId -> sopIds completed *by* completing the task
  _flashTaskIds: [],
  sections: {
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

let toastTimer = null;
function showToast(message) {
  document.querySelectorAll('.toast').forEach(el => el.remove());
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.innerHTML = `<span class="material-symbols-outlined">error</span><span>${esc(message)}</span>`;
  document.body.appendChild(toast);
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.remove(), 3500);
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
        } else if (btn.type === 'next-task') {
          html += `<div class="action-btn nav-btn next-task-btn">
            <span class="btn-label">${esc(btn.label)}</span>
            <span class="material-symbols-outlined">arrow_forward</span>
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
  renderActiveSection();
  renderPendingSection();

  // One-shot flash highlight for freshly surfaced tasks (tasks + suggestions)
  if (state._flashTaskIds.length) {
    document.querySelectorAll('.flash').forEach(el => {
      el.addEventListener('animationend', () => el.classList.remove('flash'), { once: true });
    });
    state._flashTaskIds = [];
  }
}

// ── Card markup ──────────────────────────────────────────────────────────────

// A task card. `section` is 'active' (Tasks) or 'suggestion' (Suggestions).
function taskCardHtml(taskId, section) {
  const group = TASK_GROUPS[taskId];

  // Suggestions are accepted via a leading "add" icon — no checkbox, no
  // trailing icon. Clicking anywhere on the card promotes it into Tasks.
  if (section === 'suggestion') {
    return `<div class="card task-card is-suggestion" data-task-id="${taskId}">
      <span class="material-symbols-outlined card-icon card-add">add</span>
      <span class="card-label">${esc(group.title)}</span>
    </div>`;
  }

  const dismissed = state.scratched.has(taskId);
  const completed = state.completedTasks.has(taskId);

  let cls = 'card task-card';
  let check = 'check_box_outline_blank';
  let trailing = '';

  if (dismissed) {
    cls += ' is-dismissed';
    trailing = `<span class="material-symbols-outlined card-icon card-restore" data-restore-task-id="${taskId}">restart_alt</span>`;
  } else if (completed) {
    cls += ' is-completed';
    check = 'check_box';
  } else {
    trailing = `<span class="material-symbols-outlined card-icon card-close" data-close-task-id="${taskId}">close</span>`;
  }

  return `<div class="${cls}" data-task-id="${taskId}" data-section="${section}">
    <span class="material-symbols-outlined card-icon card-check" data-check-task-id="${taskId}" data-section="${section}">${check}</span>
    <span class="card-label">${esc(group.title)}</span>
    ${trailing}
  </div>`;
}

// A SOP card (rendered only under non-dismissed Tasks).
function sopCardHtml(slot) {
  if (!slot.established) {
    return `<div class="card sop-card is-unestablished">
      <span class="material-symbols-outlined card-icon card-check">check_box_outline_blank</span>
      <span class="card-label">${esc(slot.label)}</span>
      <span class="material-symbols-outlined card-icon card-trailing">chevron_forward</span>
    </div>`;
  }

  const sopId = slot.sopId;
  const sopTitle = SOPS[sopId] ? SOPS[sopId].title : sopId;
  const completed = state.completedSops.has(sopId);
  const isCurrent = sopId === state.currentSopId;

  let cls = 'card sop-card';
  let check = 'check_box_outline_blank';
  // The current SOP shows no trailing indicator.
  let trailing = isCurrent ? '' : 'chevron_forward';

  if (completed) {
    cls += ' is-completed';
    check = 'check_box';
  } else if (isCurrent) {
    cls += ' is-current';
  } else {
    cls += ' is-established';
  }

  return `<div class="${cls}" data-sop-id="${sopId}">
    <span class="material-symbols-outlined card-icon card-check sop-check" data-check-sop-id="${sopId}">${check}</span>
    <span class="card-label">${esc(sopTitle)}</span>
    ${trailing ? `<span class="material-symbols-outlined card-icon card-trailing">${trailing}</span>` : ''}
  </div>`;
}

function renderActiveSection() {
  const container = document.getElementById('active-task-list');
  let html = '';

  state.sections.active.forEach((activeTask, idx) => {
    const taskId = activeTask.taskId;
    const dismissed = state.scratched.has(taskId);
    const flashClass = state._flashTaskIds.includes(taskId) ? ' flash' : '';
    html += `<div class="task-group${flashClass}" draggable="true" data-idx="${idx}" data-task-id="${taskId}">`;
    html += taskCardHtml(taskId, 'active');

    // Dismissed tasks hide their SOPs entirely.
    if (!dismissed) {
      for (const slot of activeTask.sopSequence) {
        html += sopCardHtml(slot);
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
    container.innerHTML = `<p class="section-empty" style="padding:40px 0;">No Suggestions</p>`;
    return;
  }
  let html = '';
  for (const taskId of state.sections.pending) {
    const flashClass = state._flashTaskIds.includes(taskId) ? ' flash' : '';
    html += `<div class="task-group${flashClass}" data-task-id="${taskId}">${taskCardHtml(taskId, 'suggestion')}</div>`;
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

// Completing a task marks it in place (green) — it is no longer moved to a
// separate Completed section. Checking again un-completes it.
function toggleTaskComplete(taskId) {
  if (state.completedTasks.has(taskId)) {
    state.completedTasks.delete(taskId);
    // Un-complete only the SOPs that completing this task had completed — SOPs
    // the user had already checked individually stay checked.
    (state.taskCascadedSops[taskId] || []).forEach(sopId => state.completedSops.delete(sopId));
    delete state.taskCascadedSops[taskId];
    renderSidebar();
    return;
  }

  const task = state.sections.active.find(t => t.taskId === taskId);
  if (task) {
    // A task can't be completed while it still has unestablished SOP slots.
    if (task.sopSequence.some(slot => !slot.established)) {
      showToast("This task still has unestablished SOPs — resolve them before marking it completed.");
      return;
    }
    // Completing the task completes every SOP under it that isn't already done,
    // remembering which ones so un-completing can undo exactly those.
    const cascaded = [];
    for (const slot of task.sopSequence) {
      if (slot.established && slot.sopId && !state.completedSops.has(slot.sopId)) {
        state.completedSops.add(slot.sopId);
        cascaded.push(slot.sopId);
      }
    }
    state.taskCascadedSops[taskId] = cascaded;
  }

  state.completedTasks.add(taskId);
  renderSidebar();
}

// Completing a SOP marks its card green in place. Checking again un-completes it.
function toggleSopComplete(sopId) {
  if (state.completedSops.has(sopId)) {
    state.completedSops.delete(sopId);
  } else {
    state.completedSops.add(sopId);
  }
  renderActiveSection();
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

// One scripted beat: the assistant surfaces a task. In ambient mode it lands in
// Suggestions for the specialist to promote; in automated mode (no Suggestions
// section) it goes straight into Tasks.
const AUTO_PROMOTE_DELAY = 800;
function aiSurface(taskId, { after = null } = {}) {
  if (state.mode === 'automated') {
    surfaceTask(taskId, { after });
  } else {
    addToPending(taskId, { after });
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

// Advance from the SOP currently in view to the first SOP of the next
// (non-dismissed) Task in the Tasks list.
function navigateToNextTask() {
  const list = state.sections.active;
  const idx = list.findIndex(t =>
    t.sopSequence.some(slot => slot.established && slot.sopId === state.currentSopId)
  );
  for (let i = idx + 1; i < list.length; i++) {
    if (state.scratched.has(list[i].taskId)) continue;
    const slot = list[i].sopSequence.find(s => s.established && s.sopId);
    if (slot) { navigateTo(slot.sopId); return; }
  }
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

  let html = '';
  for (const [id, group] of Object.entries(TASK_GROUPS)) {
    if (q && !group.title.toLowerCase().includes(q)) continue;
    const isActive = activeIds.has(id);
    html += `<div class="task-result-item${isActive ? ' disabled' : ''}" ${!isActive ? `data-add-task-id="${id}"` : ''}>
      <span>${esc(group.title)}</span>
      ${isActive ? '<span class="task-result-badge">Active</span>' : ''}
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

  // Next Task nav button (advance to first SOP of the next Task)
  const nextTaskBtn = e.target.closest('.next-task-btn');
  if (nextTaskBtn) {
    navigateToNextTask();
    return;
  }

  // Nav button (SOP link) in the procedure body
  const navBtn = e.target.closest('.nav-btn');
  if (navBtn && navBtn.dataset.sopId) {
    navigateTo(navBtn.dataset.sopId);
    return;
  }

  // Suggestion card — accept (promote into Tasks)
  const suggestion = e.target.closest('.task-card.is-suggestion[data-task-id]');
  if (suggestion) {
    surfaceTask(suggestion.dataset.taskId);
    return;
  }

  // Task card checkbox — toggle completion
  const taskCheck = e.target.closest('.card-check[data-check-task-id]');
  if (taskCheck) {
    const taskId = taskCheck.dataset.checkTaskId;
    if (state.scratched.has(taskId)) return; // dismissed: checkbox inert
    toggleTaskComplete(taskId);
    return;
  }

  // Task card close icon — dismiss
  const taskClose = e.target.closest('[data-close-task-id]');
  if (taskClose) {
    scratchTask(taskClose.dataset.closeTaskId);
    return;
  }

  // Task card restore icon — restore a dismissed task
  const taskRestore = e.target.closest('[data-restore-task-id]');
  if (taskRestore) {
    restoreTask(taskRestore.dataset.restoreTaskId);
    return;
  }

  // SOP card checkbox — toggle SOP completion
  const sopCheck = e.target.closest('.sop-check[data-check-sop-id]');
  if (sopCheck) {
    toggleSopComplete(sopCheck.dataset.checkSopId);
    return;
  }

  // SOP card body — navigate to that SOP
  const sopCard = e.target.closest('.sop-card[data-sop-id]');
  if (sopCard) {
    navigateTo(sopCard.dataset.sopId);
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
  btn.querySelector('.trigger-label').textContent = done ? 'Call complete' : 'Trigger';
  btn.querySelector('.trigger-icon').style.display = done ? 'none' : '';
}

document.getElementById('trigger-btn').addEventListener('click', fireNext);

// ── Mode toggle ─────────────────────────────────────────────────────────────

function setMode(mode) {
  if (mode === state.mode) return;
  state.mode = mode;
  document.querySelectorAll('.mode-option').forEach(b =>
    b.classList.toggle('active', b.dataset.mode === mode)
  );
  document.body.classList.toggle('mode-automated', mode === 'automated');

  // Automated mode has no Suggestions section, so any pending suggestions are
  // promoted into Tasks when switching to it.
  if (mode === 'automated' && state.sections.pending.length) {
    [...state.sections.pending].forEach(taskId => surfaceTask(taskId));
  }
  renderSidebar();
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
