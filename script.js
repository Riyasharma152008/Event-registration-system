// Sample Event Catalog
const INITIAL_EVENTS = [
  {
    id: "EVT-101",
    title: "Full Stack MERN Bootcamp",
    category: "Workshop",
    date: "20 Dec 2026",
    time: "10:00 AM - 02:00 PM",
    venue: "Seminar Hall A, Main Block",
    seats: 30,
    description: "Hands-on session covering REST APIs, database modeling, and full-stack deployment.",
    schedule: "10:00 AM Setup • 11:00 AM Backend APIs • 01:00 PM Live Deployment"
  },
  {
    id: "EVT-102",
    title: "Viksit Bharat Innovation Hackathon",
    category: "Hackathon",
    date: "27 Dec 2026",
    time: "09:00 AM - 05:00 PM",
    venue: "Computer Center Lab 2",
    seats: 25,
    description: "Build working prototypes solving real civic, sustainability, and youth entrepreneurship challenges.",
    schedule: "09:00 AM Problem Release • 12:30 PM Mentor Review • 04:00 PM Final Pitch"
  },
  {
    id: "EVT-103",
    title: "UI/UX & Responsive Web Design",
    category: "Seminar",
    date: "04 Jan 2027",
    time: "11:30 AM - 01:30 PM",
    venue: "Auditorium 1",
    seats: 40,
    description: "Learn modern CSS Grid, Flexbox, accessibility, and mobile-first interface design.",
    schedule: "11:30 AM Layout Systems • 12:30 PM Live Critique & Q&A"
  },
  {
    id: "EVT-104",
    title: "Git, GitHub & Open Source Sprint",
    category: "Workshop",
    date: "10 Jan 2027",
    time: "02:00 PM - 04:30 PM",
    venue: "Innovation Lab",
    seats: 2, // Small limit so you can easily test "Event Full"
    description: "Master branching, pull requests, and deploying live projects with GitHub Pages.",
    schedule: "02:00 PM Git Basics • 03:15 PM Live PR Workflow"
  }
];

// Load registrations from localStorage (with 2 sample records for the organizer dashboard)
const SAMPLE_REGISTRATIONS = [
  {
    regId: "REG-482910",
    eventId: "EVT-101",
    name: "Aarav Verma",
    email: "aarav.demo@example.com",
    phone: "9876501234",
    college: "SGI Sri Ganganagar",
    ticket: "Student",
    date: "11 Dec 2026"
  },
  {
    regId: "REG-739104",
    eventId: "EVT-102",
    name: "Priya Nair",
    email: "priya.demo@example.com",
    phone: "9876505678",
    college: "Rajasthan Technical Campus",
    ticket: "General",
    date: "11 Dec 2026"
  }
];

let registrations = JSON.parse(localStorage.getItem("eventhub_regs")) || SAMPLE_REGISTRATIONS;
let isOrganizerLoggedIn = sessionStorage.getItem("eventhub_org") === "true";

function saveRegistrations() {
  localStorage.setItem("eventhub_regs", JSON.stringify(registrations));
}

function getRemainingSeats(event) {
  const taken = registrations.filter((r) => r.eventId === event.id).length;
  return Math.max(0, event.seats - taken);
}

// Navigation Controller
function showView(viewName) {
  document.querySelectorAll(".view").forEach((el) => el.classList.add("hidden"));
  document.querySelectorAll(".nav-btn").forEach((btn) => btn.classList.remove("active"));

  if (viewName === "events") {
    document.getElementById("view-events").classList.remove("hidden");
    document.getElementById("nav-events").classList.add("active");
    renderEvents();
  } else if (viewName === "register") {
    document.getElementById("view-register").classList.remove("hidden");
    document.getElementById("nav-events").classList.add("active");
  } else if (viewName === "success") {
    document.getElementById("view-success").classList.remove("hidden");
  } else if (viewName === "organizer") {
    document.getElementById("nav-organizer").classList.add("active");
    if (isOrganizerLoggedIn) {
      document.getElementById("view-dashboard").classList.remove("hidden");
      populateEventFilter();
      renderDashboard();
    } else {
      document.getElementById("view-login").classList.remove("hidden");
    }
  }
}

// Render Event Cards
function renderEvents() {
  const grid = document.getElementById("events-grid");
  grid.innerHTML = INITIAL_EVENTS.map((ev) => {
    const left = getRemainingSeats(ev);
    const isFull = left === 0;
    return `
      <article class="card event-card">
        <div>
          <span class="badge ${isFull ? "full" : ""}">${isFull ? "Event Full" : `${left} Seats Left`}</span>
          <h3>${ev.title}</h3>
          <div class="event-meta">
            <span>📅 ${ev.date} • ${ev.time}</span>
            <span>📍 ${ev.venue}</span>
            <span>🏷️ ${ev.category} (Capacity: ${ev.seats})</span>
          </div>
        </div>
        <button class="btn btn-primary full-width" ${isFull ? "disabled" : ""} onclick="openRegistration('${ev.id}')">
          ${isFull ? "Event Full" : "View Details & Register"}
        </button>
      </article>
    `;
  }).join("");
}

// Open Event Details & Registration Form
function openRegistration(eventId) {
  const ev = INITIAL_EVENTS.find((item) => item.id === eventId);
  if (!ev) return;

  const left = getRemainingSeats(ev);
  document.getElementById("reg-event-id").value = ev.id;
  document.getElementById("registration-form").reset();
  clearErrors();

  document.getElementById("event-detail-card").innerHTML = `
    <span class="badge">${ev.category}</span>
    <h2>${ev.title}</h2>
    <p style="margin: 0.75rem 0;">${ev.description}</p>
    <div class="event-meta">
      <span><strong>Date:</strong> ${ev.date}</span>
      <span><strong>Time:</strong> ${ev.time}</span>
      <span><strong>Venue:</strong> ${ev.venue}</span>
      <span><strong>Schedule:</strong> ${ev.schedule}</span>
      <span><strong>Available Seats:</strong> ${left} / ${ev.seats}</span>
    </div>
  `;

  showView("register");
}

function clearErrors() {
  document.querySelectorAll(".error-msg").forEach((el) => (el.textContent = ""));
  const alertBox = document.getElementById("form-alert");
  alertBox.classList.add("hidden");
  alertBox.textContent = "";
}

function sanitize(str) {
  const div = document.createElement("div");
  div.textContent = str.trim();
  return div.innerHTML;
}

// Handle Form Submission & Validation
document.getElementById("registration-form").addEventListener("submit", function (e) {
  e.preventDefault();
  clearErrors();

  const eventId = document.getElementById("reg-event-id").value;
  const name = document.getElementById("reg-name").value.trim();
  const email = document.getElementById("reg-email").value.trim().toLowerCase();
  const phone = document.getElementById("reg-phone").value.trim();
  const college = document.getElementById("reg-college").value.trim();
  const ticket = document.getElementById("reg-ticket").value;

  let valid = true;

  if (!/^[A-Za-z\s]{2,50}$/.test(name)) {
    document.getElementById("err-name").textContent = "Enter a valid name (letters and spaces only).";
    valid = false;
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    document.getElementById("err-email").textContent = "Enter a valid email address.";
    valid = false;
  }
  if (!/^\d{10}$/.test(phone)) {
    document.getElementById("err-phone").textContent = "Enter a valid 10-digit phone number.";
    valid = false;
  }

  if (!valid) return;

  const ev = INITIAL_EVENTS.find((item) => item.id === eventId);
  const alertBox = document.getElementById("form-alert");

  // Seat limit check
  if (!ev || getRemainingSeats(ev) <= 0) {
    alertBox.textContent = "Event Full: No seats remaining for this event.";
    alertBox.className = "alert alert-error";
    return;
  }

  // Duplicate registration check (same email + same event)
  const duplicate = registrations.some((r) => r.eventId === eventId && r.email === email);
  if (duplicate) {
    alertBox.textContent = "You have already registered for this event with this email.";
    alertBox.className = "alert alert-error";
    return;
  }

  const submitBtn = document.getElementById("submit-btn");
  submitBtn.disabled = true;

  const newReg = {
    regId: "REG-" + Math.floor(100000 + Math.random() * 900000),
    eventId,
    name: sanitize(name),
    email: sanitize(email),
    phone: sanitize(phone),
    college: sanitize(college || "N/A"),
    ticket,
    date: new Date().toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })
  };

  registrations.unshift(newReg);
  saveRegistrations();

  document.getElementById("confirm-reg-id").textContent = newReg.regId;
  document.getElementById("confirm-summary").innerHTML = `
    <p><strong>Event:</strong> ${ev.title}</p>
    <p><strong>Participant:</strong> ${newReg.name}</p>
    <p><strong>Email:</strong> ${newReg.email}</p>
    <p><strong>Ticket Type:</strong> ${newReg.ticket}</p>
  `;

  submitBtn.disabled = false;
  showView("success");
});

// Organizer Login
document.getElementById("login-form").addEventListener("submit", function (e) {
  e.preventDefault();
  const user = document.getElementById("org-user").value.trim();
  const pass = document.getElementById("org-pass").value.trim();
  const errBox = document.getElementById("login-error");

  if (user === "admin" && pass === "admin123") {
    isOrganizerLoggedIn = true;
    sessionStorage.setItem("eventhub_org", "true");
    errBox.classList.add("hidden");
    showView("organizer");
  } else {
    errBox.textContent = "Invalid credentials. Use admin / admin123.";
    errBox.classList.remove("hidden");
  }
});

function logoutOrganizer() {
  isOrganizerLoggedIn = false;
  sessionStorage.removeItem("eventhub_org");
  showView("events");
}

function populateEventFilter() {
  const select = document.getElementById("filter-event");
  select.innerHTML = `<option value="ALL">All Events</option>` +
    INITIAL_EVENTS.map((ev) => `<option value="${ev.id}">${ev.title}</option>`).join("");
}

// Render Protected Organizer Dashboard
function renderDashboard() {
  const selectedEvent = document.getElementById("filter-event").value;
  const query = document.getElementById("search-participant").value.trim().toLowerCase();

  const totalSeats = INITIAL_EVENTS.reduce((sum, ev) => sum + ev.seats, 0);
  const totalRegs = registrations.length;

  document.getElementById("stats-row").innerHTML = `
    <div class="card stat-box"><p class="muted">Total Events</p><h3>${INITIAL_EVENTS.length}</h3></div>
    <div class="card stat-box"><p class="muted">Total Registrations</p><h3>${totalRegs}</h3></div>
    <div class="card stat-box"><p class="muted">Remaining Seats</p><h3>${totalSeats - totalRegs}</h3></div>
  `;

  const filtered = registrations.filter((r) => {
    const matchesEvent = selectedEvent === "ALL" || r.eventId === selectedEvent;
    const matchesQuery =
      r.name.toLowerCase().includes(query) ||
      r.email.toLowerCase().includes(query) ||
      r.regId.toLowerCase().includes(query);
    return matchesEvent && matchesQuery;
  });

  const tbody = document.getElementById("participants-tbody");
  if (filtered.length === 0) {
    tbody.innerHTML = `<tr><td colspan="6" style="text-align:center;color:#64748b;">No matching registrations found.</td></tr>`;
    return;
  }

  tbody.innerHTML = filtered.map((r) => {
    const ev = INITIAL_EVENTS.find((item) => item.id === r.eventId);
    return `
      <tr>
        <td><strong>${r.regId}</strong></td>
        <td>${r.name}<br><small class="muted">${r.college}</small></td>
        <td>${r.email}<br><small class="muted">${r.phone}</small></td>
        <td>${ev ? ev.title : r.eventId}</td>
        <td>${r.ticket}</td>
        <td>${r.date}</td>
      </tr>
    `;
  }).join("");
}

// Export Filtered Data to CSV
function exportCSV() {
  const headers = ["Registration ID", "Name", "Email", "Phone", "College", "Event ID", "Ticket Type", "Date"];
  const rows = registrations.map((r) => [r.regId, r.name, r.email, r.phone, r.college, r.eventId, r.ticket, r.date]);
  const csvContent = [headers, ...rows].map((row) => row.map((v) => `"${v}"`).join(",")).join("\n");

  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = "event_registrations.csv";
  link.click();
}

// Initial Render
renderEvents();
