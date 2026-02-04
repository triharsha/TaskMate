// -------------------------------
// INITIAL DATA
// -------------------------------
let tasks = JSON.parse(localStorage.getItem("tasks")) || [
  { id: 1, title: "Setup project repo", description: "Initialize GitHub repo", priority: "High", dueDate: "2026-02-05", status: "Pending", teamId: 1, assignee: "Alice" },
  { id: 2, title: "Design homepage", description: "Create wireframe and mockup", priority: "Medium", dueDate: "2026-02-06", status: "Pending", teamId: 1, assignee: "Bob" },
  { id: 3, title: "Implement login", description: "Build login page and auth logic", priority: "High", dueDate: "2026-02-07", status: "In-Progress", teamId: 2, assignee: "Charlie" },
  { id: 4, title: "Setup database", description: "Create tables and relationships", priority: "High", dueDate: "2026-02-08", status: "In-Progress", teamId: 2, assignee: "David" },
  { id: 5, title: "Create dashboard", description: "Build main dashboard layout", priority: "Medium", dueDate: "2026-02-09", status: "Pending", teamId: 3, assignee: "Eva" },
  { id: 6, title: "Add team management", description: "Add, delete, assign teams", priority: "Medium", dueDate: "2026-02-10", status: "Pending", teamId: 3, assignee: "Frank" },
  { id: 7, title: "Write CSS", description: "Style homepage and dashboard", priority: "Low", dueDate: "2026-02-11", status: "Completed", teamId: 4, assignee: "Grace" },
  { id: 8, title: "Setup notifications", description: "Implement task alerts", priority: "High", dueDate: "2026-02-12", status: "Pending", teamId: 4, assignee: "Hannah" },
  { id: 9, title: "Create reports page", description: "Task reports charts", priority: "Medium", dueDate: "2026-02-13", status: "Pending", teamId: 5, assignee: "Ian" },
  { id: 10, title: "Optimize performance", description: "Improve load time", priority: "High", dueDate: "2026-02-14", status: "In-Progress", teamId: 5, assignee: "Jack" },
  { id: 11, title: "Write tests", description: "Unit tests for components", priority: "Medium", dueDate: "2026-02-15", status: "Pending", teamId: 6, assignee: "Kate" },
  { id: 12, title: "Fix bugs", description: "Resolve reported issues", priority: "High", dueDate: "2026-02-16", status: "In-Progress", teamId: 6, assignee: "Leo" },
  { id: 13, title: "Update documentation", description: "Add user guide", priority: "Low", dueDate: "2026-02-17", status: "Pending", teamId: 7, assignee: "Mia" },
  { id: 14, title: "Deploy app", description: "Deploy to production server", priority: "High", dueDate: "2026-02-18", status: "Pending", teamId: 7, assignee: "Nina" },
  { id: 15, title: "Team meeting", description: "Discuss next milestones", priority: "Medium", dueDate: "2026-02-19", status: "Completed", teamId: 1, assignee: "Alice" }
];

let teams = JSON.parse(localStorage.getItem("teams")) || [
  { id: 1, name: "Frontend", members: ["Alice", "Bob"] },
  { id: 2, name: "Backend", members: ["Charlie", "David"] },
  { id: 3, name: "Design", members: ["Eva", "Frank"] },
  { id: 4, name: "QA", members: ["Grace", "Hannah"] },
  { id: 5, name: "Reports", members: ["Ian", "Jack"] },
  { id: 6, name: "Testing", members: ["Kate", "Leo"] },
  { id: 7, name: "Deployment", members: ["Mia", "Nina"] }
];

let editingTaskId = null;

// -------------------------------
// LOCAL STORAGE
// -------------------------------
function saveToLocalStorage() {
  localStorage.setItem("tasks", JSON.stringify(tasks));
  localStorage.setItem("teams", JSON.stringify(teams));
}

// -------------------------------
// RENDER TASKS
// -------------------------------
function renderTasks() {
  const columns = { Pending: "pending", "In-Progress": "inProgress", Completed: "completed" };
  Object.values(columns).forEach(col => document.getElementById(col).innerHTML = "");

  const searchVal = document.getElementById("searchInput").value.toLowerCase();
  const statusFilter = document.getElementById("filterStatus").value;
  const priorityFilter = document.getElementById("filterPriority").value;
  const teamFilter = document.getElementById("teamFilter").value;

  const filteredTasks = tasks.filter(t => {
    if (statusFilter !== "All" && t.status !== statusFilter) return false;
    if (priorityFilter !== "All" && t.priority !== priorityFilter) return false;
    if (teamFilter !== "All" && t.teamId != teamFilter) return false;
    if (searchVal && !t.title.toLowerCase().includes(searchVal) && !t.description.toLowerCase().includes(searchVal)) return false;
    return true;
  });

  let counts = { Pending: 0, "In-Progress": 0, Completed: 0 };

  filteredTasks.forEach(task => {
    counts[task.status]++;
    const card = document.createElement("div");
    card.className = "task-card p-2 mb-2 bg-white rounded shadow-sm";
    card.setAttribute("data-id", task.id);
    card.setAttribute("draggable", true);
    card.addEventListener("dragstart", drag);

    let badgeClass = "badge bg-success";
    if (task.priority === "High") badgeClass = "badge bg-danger";
    else if (task.priority === "Medium") badgeClass = "badge bg-warning text-dark";

    let teamName = task.teamId ? (teams.find(t => t.id == task.teamId)?.name || '-') : '-';

    card.innerHTML = `
      <div class="d-flex justify-content-between align-items-start">
        <div>
          <strong>${task.title}</strong>
          <span class="${badgeClass} ms-2">${task.priority}</span><br>
          <small>Due: ${task.dueDate || '-'}</small><br>
          <small>Team: ${teamName} | Assignee: ${task.assignee || '-'}</small>
        </div>
        <div class="d-flex flex-column gap-1">
          <button class="btn btn-sm btn-outline-secondary" onclick="showEditTaskModal(${task.id})">Edit</button>
          <button class="btn btn-sm btn-outline-danger" onclick="deleteTask(${task.id})">Delete</button>
        </div>
      </div>
    `;
    document.getElementById(columns[task.status]).appendChild(card);
  });

  document.getElementById("countPending").textContent = counts.Pending;
  document.getElementById("countInProgress").textContent = counts["In-Progress"];
  document.getElementById("countCompleted").textContent = counts.Completed;

  // Update Reports Section
  document.getElementById("totalTasks").textContent = tasks.length;
  document.getElementById("totalPending").textContent = counts.Pending;
  document.getElementById("totalInProgress").textContent = counts["In-Progress"];
  document.getElementById("totalCompleted").textContent = counts.Completed;

  saveToLocalStorage();
  renderTeams();
}

// -------------------------------
// TASK FUNCTIONS
// -------------------------------
function deleteTask(id) {
  if (confirm("Are you sure you want to delete this task?")) {
    tasks = tasks.filter(t => t.id !== id);
    renderTasks();
  }
}

function showAddTaskModal() {
  editingTaskId = null;
  document.getElementById("taskForm").reset();
  document.getElementById("taskModalTitle").textContent = "Add Task";
  updateTeamDropdown();
  updateAssignees();
  new bootstrap.Modal(document.getElementById("taskModal")).show();
}

function showEditTaskModal(id) {
  const task = tasks.find(t => t.id === id); if (!task) return;
  editingTaskId = id;
  document.getElementById("taskModalTitle").textContent = "Edit Task";
  document.getElementById("taskTitle").value = task.title;
  document.getElementById("taskDesc").value = task.description;
  document.getElementById("taskPriority").value = task.priority;
  document.getElementById("taskDue").value = task.dueDate;
  updateTeamDropdown(task.teamId);
  updateAssignees(task.teamId, task.assignee);
  new bootstrap.Modal(document.getElementById("taskModal")).show();
}

function saveTask() {
  const title = document.getElementById("taskTitle").value.trim();
  if (!title) { alert("Title required"); return; }
  const description = document.getElementById("taskDesc").value.trim();
  const priority = document.getElementById("taskPriority").value;
  const dueDate = document.getElementById("taskDue").value;
  const teamId = document.getElementById("taskTeam").value || null;
  const assignee = document.getElementById("taskAssignee").value;

  if (editingTaskId) {
    const task = tasks.find(t => t.id === editingTaskId);
    task.title = title; task.description = description; task.priority = priority; task.dueDate = dueDate;
    task.teamId = teamId ? parseInt(teamId) : null; task.assignee = assignee;
  } else {
    const id = tasks.length ? tasks[tasks.length - 1].id + 1 : 1;
    tasks.push({ id, title, description, priority, dueDate, status: "Pending", teamId: teamId ? parseInt(teamId) : null, assignee });
  }
  renderTasks();
  bootstrap.Modal.getInstance(document.getElementById("taskModal")).hide();
}

// -------------------------------
// TEAM FUNCTIONS
// -------------------------------
function addTeam() {
  const name = document.getElementById("teamNameInput").value.trim();
  const members = document.getElementById("teamMembersInput").value.split(",").map(m => m.trim()).filter(m => m);
  if (!name || members.length === 0) { alert("Enter team and members"); return; }
  const id = teams.length ? teams[teams.length - 1].id + 1 : 1;
  teams.push({ id, name, members });
  document.getElementById("teamNameInput").value = "";
  document.getElementById("teamMembersInput").value = "";
  renderTeams();
  alert(`Team "${name}" added!`);
}

function deleteTeam() {
  const deleteSelect = document.getElementById("deleteTeamSelect");
  const selectedId = parseInt(deleteSelect.value);
  if (!selectedId) { alert("Select a team to delete"); return; }
  const team = teams.find(t => t.id === selectedId);
  if (!team) return;

  if (confirm(`Delete team "${team.name}"? Tasks will lose this team.`)) {
    teams = teams.filter(t => t.id !== selectedId);
    tasks.forEach(task => { if (task.teamId === selectedId) { task.teamId = null; task.assignee = ""; } });
    renderTasks();
    alert(`Team "${team.name}" deleted!`);
  }
}

function renderTeams() {
  const tbody = document.getElementById("teamsTableBody");
  tbody.innerHTML = "";
  teams.forEach((t, i) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `<td>${i + 1}</td><td>${t.name}</td><td>${t.members.join(", ")}</td>`;
    tbody.appendChild(tr);
  });

  // Update team filter for tasks
  const taskFilter = document.getElementById("teamFilter");
  const selectedTask = taskFilter.value;
  taskFilter.innerHTML = `<option value="All">All Teams</option>`;
  teams.forEach(t => {
    const opt = document.createElement("option"); opt.value = t.id; opt.textContent = t.name;
    if (t.id == selectedTask) opt.selected = true;
    taskFilter.appendChild(opt);
  });

  // Update delete dropdown
  const deleteSelect = document.getElementById("deleteTeamSelect");
  deleteSelect.innerHTML = `<option value="">Select Team to Delete</option>`;
  teams.forEach(t => {
    const opt = document.createElement("option"); opt.value = t.id; opt.textContent = t.name;
    deleteSelect.appendChild(opt);
  });

  updateTeamDropdown();
}

// -------------------------------
// TEAM / ASSIGNEE DROPDOWN
// -------------------------------
function updateTeamDropdown(selectedTeamId = "") {
  const sel = document.getElementById("taskTeam"); sel.innerHTML = `<option value="">None</option>`;
  teams.forEach(t => {
    const opt = document.createElement("option"); opt.value = t.id; opt.textContent = t.name;
    if (t.id == selectedTeamId) opt.selected = true;
    sel.appendChild(opt);
  });
}

function updateAssignees(teamId = "", selected = "") {
  const sel = document.getElementById("taskAssignee"); sel.innerHTML = `<option value="">None</option>`;
  const tId = teamId || document.getElementById("taskTeam").value;
  const team = teams.find(t => t.id == tId);
  if (team) team.members.forEach(m => {
    const opt = document.createElement("option"); opt.value = m; opt.textContent = m;
    if (m == selected) opt.selected = true;
    sel.appendChild(opt);
  });
}

// -------------------------------
// DRAG & DROP
// -------------------------------
let draggedTaskId = null;
function allowDrop(e) { e.preventDefault(); }
function drag(e) { draggedTaskId = parseInt(e.target.getAttribute("data-id")); }
function drop(e) {
  e.preventDefault();
  const colId = e.currentTarget.id;
  const task = tasks.find(t => t.id === draggedTaskId);
  if (task) {
    task.status = colId === "pending" ? "Pending" : colId === "inProgress" ? "In-Progress" : "Completed";
    renderTasks();
  }
}

// -------------------------------
// FILTERS
// -------------------------------
function applyFilters() { renderTasks(); }

// -------------------------------
// SECTIONS (Dashboard / Teams / Reports)
// -------------------------------
function showSection(sectionId) {
  ["dashboardSection", "teamsSection", "reportsSection"].forEach(id => {
    document.getElementById(id).classList.add("d-none");
  });
  document.getElementById(sectionId).classList.remove("d-none");
}

// -------------------------------
// PROFILE
// -------------------------------
function showProfile() {
  const user = JSON.parse(localStorage.getItem("signupUser")) || { name: "Demo User", email: "demo@example.com" };
  document.getElementById("profileName").value = user.name;
  document.getElementById("profileEmail").value = user.email;
  document.getElementById("profileRole").value = "User";
  new bootstrap.Modal(document.getElementById("profileModal")).show();
}

function saveProfile() {
  const name = document.getElementById("profileName").value.trim();
  if (!name) { alert("Name required"); return; }
  const user = JSON.parse(localStorage.getItem("signupUser")) || {};
  user.name = name;
  localStorage.setItem("signupUser", JSON.stringify(user));
  alert("Profile saved!");
  bootstrap.Modal.getInstance(document.getElementById("profileModal")).hide();
}

// Select all navbar links
const navbarLinks = document.querySelectorAll('.navbar .nav-link');

navbarLinks.forEach(link => {
  link.addEventListener('click', function () {
    // Remove 'active' from all links
    navbarLinks.forEach(l => l.classList.remove('active'));
    // Add 'active' to the clicked link
    this.classList.add('active');
  });
});


// -------------------------------
// LOGOUT
// -------------------------------
document.getElementById("logoutBtn").addEventListener("click", () => {
  alert("Logged out!");
  window.location.href = "auth.html";
});

// PROFILE CLICK
document.getElementById("viewProfile").addEventListener("click", showProfile);

// INITIALIZE
function initDashboard() {
  const user = JSON.parse(localStorage.getItem("signupUser")) || { name: "Demo User" };
  document.getElementById("currentUserName").textContent = user.name;
  renderTasks();
}

initDashboard();


