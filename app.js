(function () {
  'use strict';

  // ─── Demo data ─────────────────────────────────────────────────────────────
  const EMPLOYEES = [
    { id: '100001', employee_name: 'Dhruv Agarwal', date: '28/02/2026, 3:57 PM', due_in: '3 DAYS', initials: 'DA' },
    { id: '100002', employee_name: 'Auto Nick Ács Ferenc', date: '28/02/2026, 2:30 PM', due_in: '3 DAYS', initials: 'AN' },
    { id: '100003', employee_name: 'Nguyen Van A', date: '27/02/2026, 5:20 PM', due_in: '2 DAYS', initials: 'NVA' },
    { id: '100004', employee_name: 'John Doe', date: '27/02/2026, 11:58 AM', due_in: '2 DAYS', initials: 'JD' },
    { id: '100005', employee_name: 'James Butler', date: '27/02/2026, 9:12 AM', due_in: '2 DAYS', initials: 'JB' },
    { id: '100006', employee_name: 'John David', date: '27/02/2026, 12:59 AM', due_in: 'TOMORROW', initials: 'JV' },
    { id: '100007', employee_name: 'Robert Brown', date: '27/02/2026, 12:59 AM', due_in: 'TOMORROW', initials: 'RB' },
    { id: '100008', employee_name: 'Brandy Johnson', date: '26/02/2026, 4:15 PM', due_in: '5 DAYS', initials: 'BJ' },
    { id: '100009', employee_name: 'Travis Kelce', date: '26/02/2026, 2:04 PM', due_in: '5 DAYS', initials: 'TK' },
    { id: '100010', employee_name: 'Sarfaraz Khan', date: '25/02/2026, 10:00 AM', due_in: '6 DAYS', initials: 'SK' },
  ];

  const ROLES = [
    'Executive - Customer Care', 'Pharmacist', 'Associate', 'Senior Associate',
    'Analyst', 'Developer', 'HR Coordinator', 'Finance Associate', 'Operations Lead', 'Support Specialist'
  ];

  const SUBTASKS = [
    { label: 'Task 1', department: 'Information Technology', assigned_date: '23/02/2026', expected_date: '28/02/2026', description: 'Computer Equipment PC - monitor/s and accessories', important: true },
    { label: 'Task 2', department: 'Information Technology', assigned_date: '23/02/2026', expected_date: '28/02/2026', description: 'Laptop and laptop Charger', important: true },
    { label: 'Task 3', department: 'HR', assigned_date: '23/02/2026', expected_date: '28/02/2026', description: 'ID card and access card handover', important: false },
    { label: 'Task 4', department: 'Finance', assigned_date: '23/02/2026', expected_date: '28/02/2026', description: 'Final settlement and dues clearance', important: true },
    { label: 'Task 5', department: 'HR', assigned_date: '23/02/2026', expected_date: '28/02/2026', description: 'Exit interview and documentation', important: false },
  ];

  const ASSIGNED_TO = 'Sridhara H K, Prakash V, Arjun Singh R, Aman Gautam';

  // ─── State ─────────────────────────────────────────────────────────────────
  let selectedId = EMPLOYEES[0].id;
  let showTasks = false;
  let currentSection = 'Clearance';
  let subtaskDone = {};
  let subtaskComment = {};
  let clearedIds = new Set();

  function getEmployee(empId) {
    const emp = EMPLOYEES.find(e => e.id === empId) || EMPLOYEES[0];
    const idx = EMPLOYEES.findIndex(e => e.id === empId);
    const role = ROLES[idx >= 0 ? idx % ROLES.length : 0];
    const status = idx >= 0 && idx % 3 === 0 ? 'Relieved' : 'Resigned';
    const relieving_date = emp.date.split(',')[0];
    return { ...emp, company: 'Rhea Healthcare Pvt. Ltd', role, relieving_date, employee_status: status, assigned_to: ASSIGNED_TO };
  }

  function getPendingEmployees() {
    return EMPLOYEES.filter(e => !clearedIds.has(e.id));
  }

  function filterBySearch(list, q) {
    if (!q || !q.trim()) return list;
    const qq = q.trim().toLowerCase();
    return list.filter(t => t.id.includes(qq) || t.employee_name.toLowerCase().includes(qq));
  }

  function allSubtasksDone(empId) {
    return SUBTASKS.every((_, i) => subtaskDone[`${empId}_${i + 1}`]);
  }

  // ─── Due date ─────────────────────────────────────────────────────────────
  function setDueDate() {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    const el = document.getElementById('dueDate');
    if (el) el.textContent = d.toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric' }).replace(/\//g, '/');
  }

  // ─── Sections ─────────────────────────────────────────────────────────────
  function showSection(section) {
    currentSection = section;
    document.querySelectorAll('.content-section').forEach(s => s.classList.add('hidden'));
    document.querySelectorAll('.nav-btn').forEach(b => b.classList.toggle('active', b.dataset.section === section));

    const sectionId = section === 'Clearance' ? 'section-clearance' : section === 'Archive' ? 'section-archive' : 'section-deboard';
    const el = document.getElementById(sectionId);
    if (el) el.classList.remove('hidden');

    if (section === 'Clearance') renderClearance();
    else if (section === 'Archive') renderArchive();
    else if (section === 'Deboard employees') renderDeboard();
  }

  function renderClearance() {
    const q = (document.getElementById('searchInput') || {}).value || '';
    const pending = getPendingEmployees();
    const tasks = filterBySearch(pending, q);

    document.getElementById('pendingCount').textContent = pending.length;

    const select = document.getElementById('profileSelect');
    select.innerHTML = '';
    if (tasks.length === 0) {
      select.innerHTML = '<option value="">No matching profiles</option>';
      document.getElementById('profileDetail').innerHTML = '<p class="empty-state">No matching profiles. Try another employee ID or clear the search.</p>';
      return;
    }

    if (!tasks.find(t => t.id === selectedId)) selectedId = tasks[0].id;

    tasks.forEach(t => {
      const opt = document.createElement('option');
      opt.value = t.id;
      opt.textContent = `${t.employee_name} (#${t.id})`;
      if (t.id === selectedId) opt.selected = true;
      select.appendChild(opt);
    });

    select.onchange = () => {
      selectedId = select.value;
      renderProfileDetail();
    };

    renderProfileDetail();
  }

  function renderProfileDetail() {
    const emp = getEmployee(selectedId);
    const empId = emp.id;
    const taskDate = emp.date.split(',')[0];

    let html = `
      <h3>Clearance task for ${escapeHtml(emp.employee_name)} (#${emp.id})</h3>
      <p class="caption">From: System<br>To: ${escapeHtml(emp.assigned_to)}</p>
      <span class="tag-due">DUE IN: ${escapeHtml(emp.due_in)}</span>
      <p class="clearance-status">Employee's clearance is initiated</p>
      <div class="employee-card">
        <div class="avatar">${escapeHtml(emp.initials)}</div>
        <div class="emp-name">${escapeHtml(emp.employee_name)} (#${emp.id})</div>
        <div class="emp-field">${escapeHtml(emp.company)}</div>
        <div class="emp-field">${escapeHtml(emp.role)}</div>
        <div class="emp-field">Relieving Date: ${escapeHtml(emp.relieving_date)}</div>
        <div class="emp-field">Employee status: <span class="emp-status">${escapeHtml(emp.employee_status)}</span></div>
      </div>
      <button type="button" class="btn btn-show-tasks" id="btnShowTasks">${showTasks ? '▲ HIDE TASKS' : '▼ SHOW TASKS'}</button>
    `;

    if (showTasks) {
      html += `
        <p><strong>Clearance task for ${escapeHtml(emp.employee_name)} (#${empId})</strong> — ${escapeHtml(taskDate)}</p>
        <span class="tag-clearance">Clearance</span> <span class="tag-overdue">OVERDUE</span>
        <hr class="divider" />
      `;
      SUBTASKS.forEach((sub, i) => {
        const idx = i + 1;
        const key = `${empId}_${idx}`;
        const isDone = !!subtaskDone[key];
        const statusClass = isDone ? 'tag-done' : 'tag-pending';
        const statusText = isDone ? 'DONE' : 'PENDING';
        const importantTag = sub.important ? '<span class="tag-important">IMPORTANT</span>' : '';
        html += `
          <div class="subtask-card" data-key="${key}">
            <div class="subtask-header">
              <span class="subtask-desc">${escapeHtml(sub.label)}</span>
              <span>${importantTag}<span class="${statusClass}">${statusText}</span></span>
            </div>
            <div class="subtask-meta">
              Assigning department: <strong>${escapeHtml(sub.department)}</strong><br>
              Assigned date: ${escapeHtml(sub.assigned_date)} | Expected completed date: ${escapeHtml(sub.expected_date)}
            </div>
            <div class="subtask-desc">${escapeHtml(sub.description)}</div>
            ${isDone
              ? `<div class="task-comment-done">✅ Done. Comment: ${escapeHtml(subtaskComment[key] || '—')}</div>`
              : `
                <div class="subtask-field">
                  <label>Attachment</label>
                  <input type="file" data-key="${key}-file" accept=".pdf,.doc,.docx,.png,.jpg,.jpeg" />
                </div>
                <div class="subtask-field">
                  <label>*Comment</label>
                  <textarea data-key="${key}-comment" placeholder="Add your comment (required to mark as done)">${escapeHtml(subtaskComment[key] || '')}</textarea>
                </div>
                <button type="button" class="btn btn-primary btn-done" data-key="${key}">DONE</button>
              `
            }
          </div>
        `;
      });

      if (allSubtasksDone(empId)) {
        html += `
          <hr class="divider" />
          <button type="button" class="btn btn-primary" id="btnDoneClearance">✅ Done clearance</button>
        `;
      }
    }

    const container = document.getElementById('profileDetail');
    container.innerHTML = html;

    document.getElementById('btnShowTasks')?.addEventListener('click', () => {
      showTasks = !showTasks;
      renderProfileDetail();
    });

    container.querySelectorAll('.btn-done').forEach(btn => {
      btn.addEventListener('click', () => {
        const key = btn.dataset.key;
        const commentEl = container.querySelector(`[data-key="${key}-comment"]`);
        const comment = commentEl ? commentEl.value.trim() : '';
        if (!comment) {
          alert('Please add a comment before marking this task as done.');
          return;
        }
        subtaskComment[key] = comment;
        subtaskDone[key] = true;
        renderProfileDetail();
      });
    });

    document.getElementById('btnDoneClearance')?.addEventListener('click', () => {
      clearedIds.add(empId);
      showTasks = false;
      showSection('Deboard employees');
    });
  }

  function renderArchive() {
    const list = document.getElementById('archiveList');
    const cleared = EMPLOYEES.filter(e => clearedIds.has(e.id));
    if (cleared.length === 0) {
      list.innerHTML = '<p class="empty-state">No cleared profiles yet. Complete all sub-tasks for a profile and click <strong>Done clearance</strong> to move it here.</p>';
      return;
    }
    list.innerHTML = cleared.map(t => {
      const emp = getEmployee(t.id);
      return `
        <details class="expander">
          <summary class="expander-summary">✅ ${escapeHtml(emp.employee_name)} (#${emp.id}) – Cleared</summary>
          <div class="expander-content">
            <div class="employee-card">
              <div class="avatar">${escapeHtml(emp.initials)}</div>
              <div class="emp-name">${escapeHtml(emp.employee_name)} (#${emp.id})</div>
              <div class="emp-field">${escapeHtml(emp.company)}</div>
              <div class="emp-field">${escapeHtml(emp.role)}</div>
              <div class="emp-field">Relieving Date: ${escapeHtml(emp.relieving_date)}</div>
              <div class="emp-field">Employee status: <span class="emp-status">${escapeHtml(emp.employee_status)}</span></div>
            </div>
            <p class="task-comment-done">All clearance tasks completed for this profile.</p>
          </div>
        </details>
      `;
    }).join('');
  }

  function renderDeboard() {
    const list = document.getElementById('deboardList');
    const deboarded = EMPLOYEES.filter(e => clearedIds.has(e.id));
    if (deboarded.length === 0) {
      list.innerHTML = '<p class="empty-state">No deboarded employees yet. Complete all tasks for a profile and click <strong>Done clearance</strong> to add them here.</p>';
      return;
    }
    list.innerHTML = deboarded.map(t => {
      const emp = getEmployee(t.id);
      const commentsHtml = SUBTASKS.map((sub, i) => {
        const key = `${t.id}_${i + 1}`;
        const comment = subtaskComment[key] || '—';
        return `<li><strong>${escapeHtml(sub.label)}</strong> — <em>${escapeHtml(sub.description)}</em><br>Comment: ${escapeHtml(comment)}</li>`;
      }).join('');
      return `
        <details class="expander">
          <summary class="expander-summary">${escapeHtml(emp.employee_name)} (#${emp.id}) – ${escapeHtml(emp.role)}</summary>
          <div class="expander-content">
            <div class="employee-card">
              <div class="avatar">${escapeHtml(emp.initials)}</div>
              <div class="emp-name">${escapeHtml(emp.employee_name)} (#${emp.id})</div>
              <div class="emp-field">${escapeHtml(emp.company)}</div>
              <div class="emp-field">${escapeHtml(emp.role)}</div>
              <div class="emp-field">Relieving Date: ${escapeHtml(emp.relieving_date)}</div>
              <div class="emp-field">Employee status: <span class="emp-status">${escapeHtml(emp.employee_status)}</span></div>
            </div>
            <div class="comments-list">
              <h4>Task comments</h4>
              <ul>${commentsHtml}</ul>
            </div>
          </div>
        </details>
      `;
    }).join('');
  }

  function escapeHtml(s) {
    if (s == null) return '';
    const div = document.createElement('div');
    div.textContent = s;
    return div.innerHTML;
  }

  // ─── Init ─────────────────────────────────────────────────────────────────
  setDueDate();
  document.querySelectorAll('.nav-btn').forEach(btn => {
    btn.addEventListener('click', () => showSection(btn.dataset.section));
  });
  document.getElementById('searchInput')?.addEventListener('input', () => {
    if (currentSection === 'Clearance') renderClearance();
  });

  showSection('Clearance');
})();
