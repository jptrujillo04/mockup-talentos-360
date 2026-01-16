document.addEventListener("DOMContentLoaded", () => {
  const page = document.body.dataset.page;
  const forcedRole = document.body.dataset.role;
  if (forcedRole) {
    localStorage.setItem("talentos360.role", forcedRole);
  }

  setSidebarStudentAvatar();

function getStaffProfile(role = "billing") {
  const base = mockData.staffProfiles?.[role] || { staff: {}, family: {} };
  const clone = (obj = {}) => JSON.parse(JSON.stringify(obj));
  const merged = { staff: clone(base.staff), family: clone(base.family) };
  try {
    const stored = localStorage.getItem(`talentos360.staffProfile.${role}`);
    if (stored) {
      const parsed = JSON.parse(stored);
      merged.staff = { ...merged.staff, ...(parsed?.staff || {}) };
      merged.family = { ...merged.family, ...(parsed?.family || {}) };
    }
  } catch {
    // ignore parse errors, fall back to base
  }
  return merged;
}

function setupStaffProfile(role = "billing") {
  const form = document.getElementById("staff-profile-form");
  if (!form) return;

  const storageKey = `talentos360.staffProfile.${role}`;
  const tabs = Array.from(document.querySelectorAll("[data-staff-tab]"));
  const panels = Array.from(document.querySelectorAll("[data-staff-panel]"));

  const staffFields = {
    name: document.getElementById("staff-name"),
    position: document.getElementById("staff-position"),
    employeeId: document.getElementById("staff-employee-id"),
    documentType: document.getElementById("staff-document-type"),
    document: document.getElementById("staff-document"),
    email: document.getElementById("staff-email"),
    phone: document.getElementById("staff-phone"),
    extension: document.getElementById("staff-extension"),
    campus: document.getElementById("staff-campus"),
    office: document.getElementById("staff-office"),
    schedule: document.getElementById("staff-schedule"),
    joinDate: document.getElementById("staff-join-date"),
    blood: document.getElementById("staff-blood"),
    emergencyNotes: document.getElementById("staff-emergency-notes"),
  };

  const familyFields = {
    name: document.getElementById("family-name"),
    relationship: document.getElementById("family-relationship"),
    phone: document.getElementById("family-phone"),
    altPhone: document.getElementById("family-alt-phone"),
    email: document.getElementById("family-email"),
    address: document.getElementById("family-address"),
    notes: document.getElementById("family-notes"),
  };

  const summaryEls = {
    name: document.getElementById("staff-summary-name"),
    position: document.getElementById("staff-summary-position"),
    id: document.getElementById("staff-summary-id"),
    campus: document.getElementById("staff-summary-campus"),
    schedule: document.getElementById("staff-summary-schedule"),
    office: document.getElementById("staff-summary-office"),
  };

  const avatarInput = document.getElementById("staff-avatar");
  const avatarFile = document.getElementById("staff-avatar-file");
  const avatarBtn = document.getElementById("staff-avatar-btn");
  const avatarPreview = document.getElementById("staff-avatar-preview");
  const printBtn = document.getElementById("staff-print-profile");

  let profile = getStaffProfile(role);

  const getPlaceholderAvatar = () => {
    const name = profile.staff?.name || "Colaborador Talentos";
    return `https://ui-avatars.com/api/?background=1d4ed8&color=fff&bold=true&name=${encodeURIComponent(name)}&size=256`;
  };

  const hydrate = () => {
    Object.entries(staffFields).forEach(([key, input]) => {
      if (input) input.value = profile.staff?.[key] ?? "";
    });
    Object.entries(familyFields).forEach(([key, input]) => {
      if (input) input.value = profile.family?.[key] ?? "";
    });
    if (avatarInput) avatarInput.value = profile.staff?.avatar || "";
    if (avatarPreview) avatarPreview.src = profile.staff?.avatar || getPlaceholderAvatar();
    if (summaryEls.name) summaryEls.name.textContent = profile.staff?.name || "-";
    if (summaryEls.position) summaryEls.position.textContent = profile.staff?.position || "-";
    if (summaryEls.id) summaryEls.id.textContent = profile.staff?.employeeId || "-";
    if (summaryEls.campus) summaryEls.campus.textContent = profile.staff?.campus || "-";
    if (summaryEls.schedule) summaryEls.schedule.textContent = profile.staff?.schedule || "-";
    if (summaryEls.office) summaryEls.office.textContent = profile.staff?.office || "-";
  };

  const persist = () => {
    const staffPayload = {};
    Object.entries(staffFields).forEach(([key, input]) => {
      staffPayload[key] = input?.value || "";
    });
    staffPayload.avatar = avatarInput?.value || profile.staff?.avatar || "";
    const familyPayload = {};
    Object.entries(familyFields).forEach(([key, input]) => {
      familyPayload[key] = input?.value || "";
    });
    profile = { staff: staffPayload, family: familyPayload };
    localStorage.setItem(storageKey, JSON.stringify(profile));
    hydrate();
    alert("Perfil actualizado.");
  };

  const activateTab = (tabKey) => {
    tabs.forEach((btn) => {
      const active = btn.dataset.staffTab === tabKey;
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-selected", active ? "true" : "false");
    });
    panels.forEach((panel) => {
      const active = panel.dataset.staffPanel === tabKey;
      panel.classList.toggle("active", active);
      if (active) panel.removeAttribute("hidden");
      else panel.setAttribute("hidden", "");
    });
  };

  tabs.forEach((btn) => {
    btn.addEventListener("click", () => activateTab(btn.dataset.staffTab));
  });

  avatarBtn?.addEventListener("click", () => avatarFile?.click());
  avatarFile?.addEventListener("change", () => {
    const file = avatarFile.files?.[0];
    if (!file || !file.type.startsWith("image/")) return;
    if (file.size > 2_000_000) {
      alert("La imagen es muy grande. Máximo 2MB.");
      avatarFile.value = "";
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result || "");
      if (avatarInput) avatarInput.value = dataUrl;
      if (avatarPreview) avatarPreview.src = dataUrl;
    };
    reader.readAsDataURL(file);
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    persist();
  });

  printBtn?.addEventListener("click", () => window.print());

  hydrate();
  activateTab("staff");
}

  if (page === "landing") {
    setupLanding();
  } else if (page === "work-with-us") {
    setupWorkWithUs();
  } else if (page === "login") {
    setupLogin();
  } else if (page === "student") {
    renderStudentDashboard();
  } else if (page === "student-profile") {
    setupStudentProfile();
  } else if (page === "student-payments") {
    renderStudentPayments();
  } else if (page === "student-grades") {
    renderStudentGrades();
  } else if (page === "student-subject-grades") {
    renderStudentSubjectGrades();
  } else if (page === "student-activities") {
    renderStudentActivitiesIndex();
  } else if (page === "student-subject-activities") {
    renderStudentSubjectActivities();
  } else if (page === "student-activity-detail") {
    renderStudentActivityDetail();
  } else if (page === "student-observer") {
    renderStudentObserver();
  } else if (page === "student-resources") {
    renderStudentResources();
  } else if (page === "teacher-profile") {
    setupStaffProfile("teacher");
  } else if (page === "teacher") {
    renderTeacherDashboard();
  } else if (page === "teacher-observer") {
    renderTeacherObserver();
  } else if (page === "teacher-grading") {
    renderTeacherGrading();
  } else if (page === "teacher-uploads") {
    renderTeacherUploads();
  } else if (page === "teacher-attendance") {
    renderTeacherAttendance();
  } else if (page === "rector") {
    renderRectorDashboard();
  } else if (page === "psychologist") {
    renderPsychologistDashboard();
  } else if (page === "billing") {
    renderBillingDashboard();
  } else if (page === "billing-profile") {
    setupStaffProfile("billing");
  } else if (page === "mail") {
    renderMail();
  }
});

function getCurrentRole() {
  const saved = localStorage.getItem("talentos360.role");
  return saved || "Estudiante";
}

function parseDateToISO(value) {
  if (!value) return "";
  const raw = String(value).trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(raw)) return raw;

  const normalizeSpanishMonth = (s) =>
    s
      .replace(/enero/gi, "Jan")
      .replace(/febrero/gi, "Feb")
      .replace(/marzo/gi, "Mar")
      .replace(/abril/gi, "Apr")
      .replace(/mayo/gi, "May")
      .replace(/junio/gi, "Jun")
      .replace(/julio/gi, "Jul")
      .replace(/agosto/gi, "Aug")
      .replace(/septiembre/gi, "Sep")
      .replace(/setiembre/gi, "Sep")
      .replace(/octubre/gi, "Oct")
      .replace(/noviembre/gi, "Nov")
      .replace(/diciembre/gi, "Dec");

  const attempt = (s) => {
    const d = new Date(s);
    if (Number.isNaN(d.getTime())) return "";
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    const dd = String(d.getDate()).padStart(2, "0");
    return `${yyyy}-${mm}-${dd}`;
  };

  return attempt(raw) || attempt(normalizeSpanishMonth(raw)) || "";
}

function setupLanding() {
  const btnLegal = document.getElementById("btn-legal");
  const modalLegal = document.getElementById("modal-legal");
  const closeLegal = document.getElementById("close-legal");
  const tableBody = document.querySelector("#legal-table tbody");
  const form = document.getElementById("work-with-us");

  mockData.landingDocuments.forEach((doc) => {
    const row = document.createElement("tr");
    row.innerHTML = `
      <td>${doc.name}</td>
      <td>${doc.type}</td>
      <td>${doc.size}</td>
      <td><button class="btn btn-outline">Descargar</button></td>
    `;
    tableBody.appendChild(row);
  });

  btnLegal?.addEventListener("click", () => modalLegal.classList.add("active"));
  closeLegal?.addEventListener("click", () => modalLegal.classList.remove("active"));
  modalLegal?.addEventListener("click", (e) => {
    if (e.target === modalLegal) modalLegal.classList.remove("active");
  });

  form?.addEventListener("submit", (e) => {
    e.preventDefault();
    alert("Gracias por tu interés. Revisaremos tu perfil enseguida.");
    form.reset();
  });

  document.querySelectorAll("[data-scroll]").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.preventDefault();
      document.querySelector(btn.dataset.scroll)?.scrollIntoView({ behavior: "smooth" });
    });
  });
}

function setupWorkWithUs() {
  const form = document.getElementById("work-with-us-form");

  form?.addEventListener("submit", (e) => {
    e.preventDefault();
    alert("Gracias por tu interés. Revisaremos tu perfil enseguida.");
    form.reset();
  });
}

function setupLogin() {
  const tabs = document.querySelectorAll(".login-tab");
  const hiddenRole = document.getElementById("selected-role");
  const form = document.getElementById("login-form");
  tabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      tabs.forEach((t) => t.classList.remove("active"));
      tab.classList.add("active");
      hiddenRole.value = tab.dataset.role;
    });
  });

  form?.addEventListener("submit", (e) => {
    e.preventDefault();
    localStorage.setItem("talentos360.role", hiddenRole.value);
    const route = mockData.roleRoutes[hiddenRole.value] || "student/dashboard-student.html";
    window.location.href = route;
  });
}

function renderMail() {
  const role = getCurrentRole();
  const roleEl = document.getElementById("mail-role");
  if (roleEl) roleEl.textContent = `Bandeja de entrada · ${role}`;

  const list = document.getElementById("mail-messages");
  if (!list) return;
  list.innerHTML = "";

  const messages =
    role === "Estudiante"
      ? getStudentProfile().messages || []
      : (mockData.mailMessages && mockData.mailMessages[role]) || [];

  const pagerLabel = document.getElementById("mail-pagination");
  const prevBtn = document.getElementById("mail-prev");
  const nextBtn = document.getElementById("mail-next");
  const searchInput = document.getElementById("mail-search");

  const readModal = document.getElementById("mail-read-modal");
  const readCloseBtn = document.getElementById("mail-read-close");
  const readSubject = document.getElementById("mail-read-subject");
  const readMeta = document.getElementById("mail-read-meta");
  const readBody = document.getElementById("mail-read-body");
  const readAttachments = document.getElementById("mail-read-attachments");

  const closeReadModal = () => readModal?.classList.remove("active");
  readCloseBtn?.addEventListener("click", closeReadModal);
  readModal?.addEventListener("click", (e) => {
    if (e.target === readModal) closeReadModal();
  });

  const openReadModal = (msg) => {
    if (!readModal) return;
    if (readSubject) readSubject.textContent = msg.subject || "Mensaje";
    if (readMeta) readMeta.textContent = `${msg.from || ""}${msg.from ? " · " : ""}${msg.date || ""}`;
    if (readBody) readBody.textContent = msg.body || "(Sin contenido)";

    if (readAttachments) {
      const attachments = Array.isArray(msg.attachments) ? msg.attachments : [];
      readAttachments.innerHTML = "";
      if (!attachments.length) {
        const li = document.createElement("li");
        li.style.color = "var(--muted)";
        li.textContent = "Sin adjuntos";
        readAttachments.appendChild(li);
      } else {
        attachments.forEach((att) => {
          const name = typeof att === "string" ? att : String(att?.name || "Adjunto");
          const url = typeof att === "string" ? "" : String(att?.url || "");
          const li = document.createElement("li");
          li.style.display = "flex";
          li.style.alignItems = "center";
          li.style.justifyContent = "flex-start";
          li.style.gap = "0.75rem";

          const download = document.createElement("a");
          download.href = url || "#";
          download.setAttribute("role", "button");
          download.style.display = "inline-flex";
          download.style.alignItems = "center";
          download.style.justifyContent = "center";
          download.style.width = "24px";
          download.style.height = "24px";
          download.style.borderRadius = "0.45rem";
          download.style.border = "1px solid var(--border)";
          download.style.color = "var(--primary)";
          download.style.textDecoration = "none";
          download.innerHTML = `
            <svg class="action-icon" style="width:13px; height:13px;" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M12 3v10" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
              <path d="M8 11l4 4 4-4" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
              <path d="M5 21h14" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
            </svg>
          `;
          download.addEventListener("click", (e) => {
            if (!url) {
              e.preventDefault();
              alert(`Descargar: ${name}`);
              return;
            }
            e.preventDefault();
            const a = document.createElement("a");
            a.href = url;
            a.download = name;
            document.body.appendChild(a);
            a.click();
            a.remove();
          });

          const text = document.createElement("div");
          text.style.flex = "1";
          text.innerHTML = `<strong>${name}</strong>`;

          li.appendChild(download);
          li.appendChild(text);
          readAttachments.appendChild(li);
        });
      }
    }

    readModal.classList.add("active");
  };

  let currentPage = 1;
  const pageSize = 5;
  let selectedDate = "";

  const getFiltered = () => {
    const q = query.trim().toLowerCase();
    if (!q) return messages;
    return messages.filter((m) => {
      const haystack = `${m.subject || ""} ${m.from || ""} ${m.body || ""}`.toLowerCase();
      return haystack.includes(q);
    });
  };

  const renderPage = () => {
    list.innerHTML = "";

    const filtered = getFiltered();
    const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
    if (currentPage > totalPages) currentPage = totalPages;

    if (!filtered.length) {
      const li = document.createElement("li");
      li.className = "message";
      li.innerHTML = `<strong>Sin mensajes</strong><br/><span style="color:var(--muted);">No hay correos internos para mostrar.</span>`;
      list.appendChild(li);
    } else {
      const start = (currentPage - 1) * pageSize;
      const pageItems = filtered.slice(start, start + pageSize);

      pageItems.forEach((msg) => {
        const item = document.createElement("li");
        item.className = "message";
        item.innerHTML = `<strong>${msg.subject}</strong><br/><span>${msg.from}</span> · ${msg.date}`;
        item.style.cursor = "pointer";
        item.addEventListener("click", () => openReadModal(msg));
        list.appendChild(item);
      });
    }

    if (pagerLabel) pagerLabel.textContent = `Página ${currentPage} de ${totalPages}`;
    if (prevBtn) prevBtn.disabled = currentPage <= 1;
    if (nextBtn) nextBtn.disabled = currentPage >= totalPages;
  };

  prevBtn?.addEventListener("click", () => {
    if (currentPage > 1) {
      currentPage -= 1;
      renderPage();
    }
  });

  nextBtn?.addEventListener("click", () => {
    currentPage += 1;
    renderPage();
  });

  searchInput?.addEventListener("input", (e) => {
    query = String(e.target.value || "");
    currentPage = 1;
    renderPage();
  });

  renderPage();

  const modal = document.getElementById("mail-compose-modal");
  const closeBtn = document.getElementById("mail-compose-close");
  const composeBtn = document.getElementById("mail-compose");
  const form = document.getElementById("mail-compose-form");
  const attachBtn = document.getElementById("mail-attach");
  const fileInput = document.getElementById("mail-attachment");

  const openModal = () => modal?.classList.add("active");
  const closeModal = () => modal?.classList.remove("active");

  composeBtn?.addEventListener("click", openModal);
  closeBtn?.addEventListener("click", closeModal);
  modal?.addEventListener("click", (e) => {
    if (e.target === modal) closeModal();
  });

  attachBtn?.addEventListener("click", () => fileInput?.click());

  form?.addEventListener("submit", (e) => {
    e.preventDefault();
    const to = document.getElementById("mail-to")?.value?.trim() || "";
    const body = document.getElementById("mail-body")?.value?.trim() || "";
    const file = fileInput?.files?.[0];
    const fileLabel = file ? `\nAdjunto: ${file.name}` : "";
    alert(`Mensaje enviado a: ${to}\n\n${body}${fileLabel}`);
    form.reset();
    closeModal();
  });
}

function renderStudentDashboard() {
  const student = getStudentProfile();
  const nameEl = document.getElementById("student-name");
  if (nameEl) nameEl.textContent = student.name;

  const gradeEl = document.getElementById("student-grade");
  if (gradeEl) gradeEl.textContent = student.grade;

  const parentsEl = document.getElementById("student-parents");
  if (parentsEl) {
    parentsEl.innerHTML = `
      Madre: <strong>${student.parents.mother}</strong> · Padre: <strong>${student.parents.father}</strong><br/>
      Contacto: ${student.parents.contact}
    `;
  }

  const avatarEl = document.getElementById("student-avatar");
  if (avatarEl) avatarEl.src = student.avatar;

  const pendingEl = document.getElementById("pending-balance");
  if (pendingEl) {
    pendingEl.textContent = student.account.pending.toLocaleString("es-CO", {
      style: "currency",
      currency: "COP",
    });
  }

  const dueEl = document.getElementById("due-date");
  if (dueEl) dueEl.textContent = student.account.dueDate;

  const tbody = document.getElementById("subjects-body");
  const detailPanel = document.getElementById("subject-detail");
  if (tbody) {
    student.subjects.forEach((subject, idx) => {
      const row = document.createElement("tr");
      row.innerHTML = `
        <td>${subject.name}</td>
        <td>${subject.teacher}</td>
        <td>${subject.score.toFixed(1)}</td>
      `;
      if (detailPanel) {
        row.addEventListener("click", () => {
          detailPanel.querySelector("h4").textContent = subject.name;
          detailPanel.querySelector(".cognitive").textContent = subject.detail.cognitive;
          detailPanel.querySelector(".procedural").textContent = subject.detail.procedural;
          detailPanel.querySelector(".propositional").textContent = subject.detail.propositional;
        });
        if (idx === 0) row.click();
      }
      tbody.appendChild(row);
    });
  }

  const messagesList = document.getElementById("messages");
  if (messagesList) {
    student.messages.forEach((msg) => {
      const item = document.createElement("li");
      item.className = "message";
      item.innerHTML = `<strong>${msg.subject}</strong><br/><span>${msg.from}</span> · ${msg.date}`;
      messagesList.appendChild(item);
    });
  }

  populateList("evaluations", student.evaluations, (item) => `
    <div>
      <strong>${item.name}</strong>
      <p>${item.date}</p>
    </div>
    <button class="btn btn-outline">Iniciar</button>
  `);

  populateList("resources", student.resources, (item) => `
    <div>
      <strong>${item.title}</strong>
      <p>${item.type}</p>
    </div>
    <button class="btn btn-outline">Descargar</button>
  `);

  populateList("observations", student.observations, (item) => `
    <strong>${item.date}</strong>
    <p>${item.note}</p>
  `);

  const scheduleGrid = document.getElementById("schedule-grid");
  student.schedule.forEach((day) => {
    const col = document.createElement("div");
    col.className = "schedule-cell";
    col.innerHTML = `<strong>${day.day}</strong><ul class="list" style="margin-top:0.5rem;">
      ${day.blocks.map((block) => `<li>${block}</li>`).join("")}
    </ul>`;
    scheduleGrid.appendChild(col);
  });

  document.getElementById("print-receipt")?.addEventListener("click", () => window.print());
}

function renderStudentObserver() {
  const student = getStudentProfile();
  const rows = Array.isArray(student.observerRecords) ? student.observerRecords : [];

  const tbody = document.getElementById("observer-body");
  const searchInput = document.getElementById("observer-search");
  const pagerLabel = document.getElementById("observer-pagination");
  const prevBtn = document.getElementById("observer-prev");
  const nextBtn = document.getElementById("observer-next");
  const exportBtn = document.getElementById("observer-export");

  if (!tbody) return;

  if (exportBtn && !exportBtn.dataset.bound) {
    exportBtn.addEventListener("click", (e) => {
      e.preventDefault();
      alert("Descargar historial");
    });
    exportBtn.dataset.bound = "1";
  }

  let currentPage = 1;
  const pageSize = 5;
  let query = "";

  const getFiltered = () => {
    const q = query.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter((r) => {
      const haystack = `${r.typeTitle || ""} ${r.typeTags || ""} ${r.description || ""} ${r.action || ""} ${r.anota || ""} ${r.guardianName || ""} ${r.studentName || ""}`.toLowerCase();
      return haystack.includes(q);
    });
  };

  const renderPage = () => {
    const filtered = getFiltered();
    const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
    if (currentPage > totalPages) currentPage = totalPages;

    tbody.innerHTML = "";

    if (!filtered.length) {
      const tr = document.createElement("tr");
      tr.innerHTML = `<td colspan="7" style="color:var(--muted);">Sin registros</td>`;
      tbody.appendChild(tr);
    } else {
      const start = (currentPage - 1) * pageSize;
      const pageItems = filtered.slice(start, start + pageSize);

      pageItems.forEach((r) => {
        const tr = document.createElement("tr");
        tr.innerHTML = `
          <td>${r.period ?? ""}</td>
          <td>
            <div>
              <strong style="color:var(--danger); text-transform:uppercase;">${r.typeTitle || ""}</strong>
              <p style="margin-top:0.35rem; color:var(--muted);">${r.typeTags || ""}</p>
              <p style="margin-top:0.5rem;">${r.description || ""}</p>
            </div>
          </td>
          <td>${r.date || ""}</td>
          <td>${r.action || ""}</td>
          <td><strong>${r.anota || ""}</strong></td>
          <td>
            <div>
              <strong>${r.guardianName || ""}</strong>
              <p style="margin-top:0.35rem; color:var(--muted);">${r.guardianMeta || ""}</p>
              <p style="margin-top:0.35rem; color:var(--muted);">${r.guardianObs || ""}</p>
            </div>
          </td>
          <td>
            <div>
              <strong style="font-size:1.05rem; letter-spacing:0.01em;">${r.studentName || ""}</strong>
              <p style="margin-top:0.35rem; color:var(--muted);">${r.studentMeta || ""}</p>
              <p style="margin-top:0.35rem; color:var(--muted);">${r.studentObs || ""}</p>
            </div>
          </td>
        `;
        tbody.appendChild(tr);
      });
    }

    if (pagerLabel) pagerLabel.textContent = `Página ${currentPage} de ${totalPages}`;
    if (prevBtn) prevBtn.disabled = currentPage <= 1;
    if (nextBtn) nextBtn.disabled = currentPage >= totalPages;
  };

  if (prevBtn && !prevBtn.dataset.bound) {
    prevBtn.addEventListener("click", () => {
      if (currentPage > 1) {
        currentPage -= 1;
        renderPage();
      }
    });
    prevBtn.dataset.bound = "1";
  }

  if (nextBtn && !nextBtn.dataset.bound) {
    nextBtn.addEventListener("click", () => {
      currentPage += 1;
      renderPage();
    });
    nextBtn.dataset.bound = "1";
  }

  if (searchInput && !searchInput.dataset.bound) {
    searchInput.addEventListener("input", (e) => {
      query = String(e.target.value || "");
      currentPage = 1;
      renderPage();
    });
    searchInput.dataset.bound = "1";
  }

  renderPage();
}

function renderStudentActivitiesIndex() {
  const student = getStudentProfile();
  const grid = document.getElementById("activities-subjects");
  if (!grid) return;

  const searchInput = document.getElementById("activities-search");
  const emptyState = document.getElementById("activities-empty");
  const normalize = (value) => String(value || "").trim().toLowerCase();

  const goToSubject = (name) => {
    const url = `/student/subject-activities-student.html?subject=${encodeURIComponent(name)}`;
    window.location.href = url;
  };

  const renderCards = () => {
    const query = normalize(searchInput?.value);
    const subjects = student.subjects || [];
    const filtered = subjects.filter((subject) => {
      if (!query) return true;
      return normalize(subject.name).includes(query) || normalize(subject.teacher).includes(query);
    });

    grid.innerHTML = "";
    filtered.forEach((subject) => {
      const activities = subject.activities || [];
      const submitted = activities.filter((activity) => getActivitySubmission(subject.name, activity.activity)).length;
      const pending = Math.max(activities.length - submitted, 0);

      const card = document.createElement("article");
      card.className = "card";
      card.style.display = "flex";
      card.style.flexDirection = "column";
      card.style.gap = "0.75rem";
      card.style.cursor = "pointer";
      card.innerHTML = `
        <div>
          <p class="label" style="margin-bottom:0.15rem;">Materia</p>
          <h3 style="margin:0;">${subject.name}</h3>
          <p style="color:var(--muted); margin:0.25rem 0 0;">${subject.teacher || "Docente asignado"}</p>
        </div>
        <div style="display:flex; align-items:center; gap:1.25rem; flex-wrap:wrap;">
          <div style="text-align:left;">
            <p class="label" style="margin-bottom:0.15rem;">Actividades</p>
            <strong>${activities.length}</strong>
          </div>
          <div style="text-align:left;">
            <p class="label" style="margin-bottom:0.15rem;">Entregadas</p>
            <strong>${submitted}</strong>
          </div>
          <div style="text-align:left;">
            <p class="label" style="margin-bottom:0.15rem;">Pendientes</p>
            <strong>${pending}</strong>
          </div>
          <button class="btn" type="button" data-view-subject="${subject.name}" style="margin-left:auto; min-width:0;">Ver actividades</button>
        </div>
      `;

      card.addEventListener("click", (event) => {
        if (event.target.closest("button")) return;
        goToSubject(subject.name);
      });

      card.querySelector("[data-view-subject]")?.addEventListener("click", (event) => {
        event.stopPropagation();
        goToSubject(subject.name);
      });

      grid.appendChild(card);
    });

    if (emptyState) emptyState.style.display = filtered.length ? "none" : "block";
  };

  if (searchInput && !searchInput.dataset.bound) {
    searchInput.addEventListener("input", renderCards);
    searchInput.dataset.bound = "1";
  }

  renderCards();
}

function renderStudentResources() {
  const student = getStudentProfile();
  const subjects = Array.isArray(student.subjects) ? student.subjects : [];

  const subjectSelect = document.getElementById("resources-subject");
  const searchInput = document.getElementById("resources-search");
  const tbody = document.getElementById("resources-body");
  const pagerLabel = document.getElementById("resources-pagination");
  const prevBtn = document.getElementById("resources-prev");
  const nextBtn = document.getElementById("resources-next");

  if (!subjectSelect || !tbody) return;

  subjectSelect.innerHTML = "";
  subjects.forEach((s, idx) => {
    const opt = document.createElement("option");
    opt.value = String(idx);
    opt.textContent = s.name;
    subjectSelect.appendChild(opt);
  });

  let currentPage = 1;
  const pageSize = 7;
  let query = "";
  let subjectIndex = 0;

  const getRows = () => {
    const subject = subjects[subjectIndex];
    const acts = Array.isArray(subject?.activities) ? subject.activities : [];
    const out = [];
    acts.forEach((a) => {
      const mats = Array.isArray(a.materials) ? a.materials : [];
      mats.forEach((m) => {
        out.push({ period: a.period || "", activity: a.activity || "", material: m });
      });
    });
    return out;
  };

  const getFiltered = () => {
    const all = getRows();
    const q = query.trim().toLowerCase();
    if (!q) return all;
    return all.filter((r) => {
      const mat = r.material || {};
      const title = typeof mat === "string" ? mat : String(mat.title || "");
      const type = typeof mat === "string" ? "" : String(mat.type || "");
      const haystack = `${r.activity} ${title} ${type}`.toLowerCase();
      return haystack.includes(q);
    });
  };

  const openMaterial = (mat) => {
    const title = typeof mat === "string" ? mat : String(mat.title || "Material");
    const url = typeof mat === "string" ? "" : String(mat.url || "");
    if (!url) {
      alert(`Abrir: ${title}`);
      return;
    }
    const a = document.createElement("a");
    a.href = url;
    a.target = "_blank";
    a.rel = "noreferrer";
    document.body.appendChild(a);
    a.click();
    a.remove();
  };

  const renderTable = () => {
    const filtered = getFiltered();
    const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
    if (currentPage > totalPages) currentPage = totalPages;

    tbody.innerHTML = "";
    if (!filtered.length) {
      const tr = document.createElement("tr");
      tr.innerHTML = `<td colspan="5" style="color:var(--muted);">Sin material registrado</td>`;
      tbody.appendChild(tr);
    } else {
      const start = (currentPage - 1) * pageSize;
      const pageItems = filtered.slice(start, start + pageSize);
      pageItems.forEach((r) => {
        const mat = r.material || {};
        const title = typeof mat === "string" ? mat : String(mat.title || "");
        const type = typeof mat === "string" ? "" : String(mat.type || "");
        const tr = document.createElement("tr");
        tr.innerHTML = `
          <td>${r.period || ""}</td>
          <td>${r.activity}</td>
          <td><strong>${title}</strong></td>
          <td>${type}</td>
          <td><button class="btn btn-outline" type="button">Abrir</button></td>
        `;
        tr.querySelector("button")?.addEventListener("click", () => openMaterial(mat));
        tbody.appendChild(tr);
      });
    }

    if (pagerLabel) pagerLabel.textContent = `Página ${currentPage} de ${Math.max(1, Math.ceil(filtered.length / pageSize))}`;
    if (prevBtn) prevBtn.disabled = currentPage <= 1;
    if (nextBtn) nextBtn.disabled = currentPage >= Math.max(1, Math.ceil(filtered.length / pageSize));
  };

  if (!subjectSelect.dataset.bound) {
    subjectSelect.addEventListener("change", () => {
      subjectIndex = Number(subjectSelect.value) || 0;
      currentPage = 1;
      renderTable();
    });
    subjectSelect.dataset.bound = "1";
  }

  if (dateInput && !dateInput.dataset.bound) {
    const handleDateFilterChange = () => {
      currentPage = 1;
      renderPage();
    };
    dateInput.addEventListener("change", handleDateFilterChange);
    dateInput.addEventListener("input", handleDateFilterChange);
    dateInput.dataset.bound = "1";
  }

  if (prevBtn && !prevBtn.dataset.bound) {
    prevBtn.addEventListener("click", () => {
      if (currentPage > 1) {
        currentPage -= 1;
        renderTable();
      }
    });
    prevBtn.dataset.bound = "1";
  }

  if (nextBtn && !nextBtn.dataset.bound) {
    nextBtn.addEventListener("click", () => {
      currentPage += 1;
      renderTable();
    });
    nextBtn.dataset.bound = "1";
  }

  renderTable();
}

function renderTeacherObserver() {
  const studentSelect = document.getElementById("teacher-observer-student");
  const dateInput = document.getElementById("teacher-observer-date");
  const tbody = document.getElementById("teacher-observer-body");
  const pagerLabel = document.getElementById("teacher-observer-pagination");
  const prevBtn = document.getElementById("teacher-observer-prev");
  const nextBtn = document.getElementById("teacher-observer-next");
  const newBtn = document.getElementById("teacher-observer-new");
  const modal = document.getElementById("teacher-observer-modal");
  const saveBtn = document.getElementById("teacher-observer-save");

  if (!studentSelect || !tbody) return;

  const teacherStudents = Array.isArray(mockData.teacher?.students) ? mockData.teacher.students : [];

  const toKey = (student) => {
    const base = String(student?.id || student?.document || student?.name || "student");
    return `talentos360.teacherObserver.${base}`;
  };

  const safeParse = (raw) => {
    try {
      return JSON.parse(raw);
    } catch {
      return null;
    }
  };

  const loadRecords = (student) => {
    const fromStorage = safeParse(localStorage.getItem(toKey(student)) || "");
    if (Array.isArray(fromStorage)) return fromStorage;

    const baseStudent = (mockData.students || []).find((s) => String(s.name) === String(student?.name));
    if (Array.isArray(baseStudent?.observerRecords)) {
      return baseStudent.observerRecords.map((r) => ({
        ...r,
        signatureRequested: Boolean(r.signatureRequested),
        studentSigned: Boolean(r.studentSigned),
      }));
    }
    return [];
  };

  const saveRecords = (student, records) => {
    localStorage.setItem(toKey(student), JSON.stringify(records));
  };

  const formatDate = (d) => {
    const dd = String(d.getDate()).padStart(2, "0");
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    const yyyy = String(d.getFullYear());
    return `${dd}-${mm}-${yyyy}`;
  };

  studentSelect.innerHTML = "";
  teacherStudents.forEach((s, idx) => {
    const opt = document.createElement("option");
    opt.value = String(idx);
    opt.textContent = `${s.name} · ${s.grade} · ${s.subject}`;
    studentSelect.appendChild(opt);
  });

  let selectedIndex = 0;
  let currentPage = 1;
  const pageSize = 6;

  const getSelectedStudent = () => teacherStudents[selectedIndex];

  const sanitizeDateString = (value) => String(value || "").trim().replace(/\//g, "-");

  const parseDateKey = (raw) => {
    const safe = sanitizeDateString(raw);
    if (!safe) return "";
    if (/^\d{4}-\d{2}-\d{2}$/.test(safe)) return safe;
    if (/^\d{2}-\d{2}-\d{4}$/.test(safe)) {
      const [dd, mm, yyyy] = safe.split("-");
      return `${yyyy}-${mm}-${dd}`;
    }
    return parseDateToISO?.(safe) || "";
  };

  const getFilterDate = () => parseDateKey(dateInput?.value || "");

  const normalizeRecordDate = (value) => {
    const raw = sanitizeDateString(value);
    if (!raw) return "";
    if (/^\d{2}-\d{2}-\d{4}$/.test(raw)) {
      const [dd, mm, yyyy] = raw.split("-");
      return `${yyyy}-${mm}-${dd}`;
    }
    if (/^\d{4}-\d{2}-\d{2}$/.test(raw)) {
      return raw;
    }
    if (typeof parseDateToISO === "function") {
      return parseDateToISO(raw);
    }
    return "";
  };

  const getFiltered = (records) => {
    const currentFilter = getFilterDate();
    if (!currentFilter) return records;
    return records.filter((r) => normalizeRecordDate(r.date) === currentFilter);
  };

  const renderPage = () => {
    const student = getSelectedStudent();
    const all = loadRecords(student);
    const filtered = getFiltered(all);

    const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
    if (currentPage > totalPages) currentPage = totalPages;

    tbody.innerHTML = "";
    if (!filtered.length) {
      const tr = document.createElement("tr");
      tr.innerHTML = `<td colspan="6" style="color:var(--muted);">Sin registros</td>`;
      tbody.appendChild(tr);
    } else {
      const start = (currentPage - 1) * pageSize;
      const pageItems = filtered.slice(start, start + pageSize);

      pageItems.forEach((r, idx) => {
        const isRequested = Boolean(r.signatureRequested);
        const isSigned = Boolean(r.studentSigned);
        const signLabel = isSigned ? "Firmada" : isRequested ? "Solicitada" : "—";

        const tr = document.createElement("tr");
        tr.innerHTML = `
          <td>${r.period ?? ""}</td>
          <td>
            <div>
              <strong style="text-transform:uppercase;">${r.typeTitle || ""}</strong>
              <p style="margin-top:0.35rem; color:var(--muted);">${r.typeTags || ""}</p>
              <p style="margin-top:0.5rem;">${r.description || ""}</p>
            </div>
          </td>
          <td>${r.date || ""}</td>
          <td>${r.anota || ""}</td>
          <td>${signLabel}</td>
          <td>
            <button class="btn btn-outline" type="button" data-action="toggle-sign" data-index="${idx}">${isRequested ? "Cancelar" : "Solicitar"}</button>
          </td>
        `;
        tbody.appendChild(tr);
      });

      tbody.querySelectorAll("button[data-action='toggle-sign']").forEach((btn) => {
        btn.addEventListener("click", () => {
          const student = getSelectedStudent();
          const all = loadRecords(student);
          const filtered = getFiltered(all);
          const localIdx = Number(btn.dataset.index) || 0;
          const item = filtered[localIdx];
          if (!item) return;

          const targetIndex = all.findIndex((r) => r === item || (r.date === item.date && r.description === item.description && r.typeTitle === item.typeTitle && r.period === item.period));
          if (targetIndex < 0) return;

          const next = { ...all[targetIndex] };
          next.signatureRequested = !Boolean(next.signatureRequested);
          if (!next.signatureRequested) next.studentSigned = false;
          all[targetIndex] = next;
          saveRecords(student, all);
          renderPage();
        });
      });
    }

    if (pagerLabel) pagerLabel.textContent = `Página ${currentPage} de ${Math.max(1, Math.ceil(filtered.length / pageSize))}`;
    if (prevBtn) prevBtn.disabled = currentPage <= 1;
    if (nextBtn) nextBtn.disabled = currentPage >= Math.max(1, Math.ceil(filtered.length / pageSize));
  };

  const openModal = () => {
    if (!modal) return;
    modal.classList.add("active");
  };

  const closeModal = () => {
    if (!modal) return;
    modal.classList.remove("active");
  };

  if (newBtn && !newBtn.dataset.bound) {
    newBtn.addEventListener("click", openModal);
    newBtn.dataset.bound = "1";
  }

  if (modal && !modal.dataset.bound) {
    modal.addEventListener("click", (e) => {
      if (e.target.dataset.closeModal === "teacher-observer-modal" || e.target === modal) {
        closeModal();
      }
    });
    modal.dataset.bound = "1";
  }

  if (saveBtn && !saveBtn.dataset.bound) {
    saveBtn.addEventListener("click", () => {
      const student = getSelectedStudent();
      if (!student) return;

      const periodEl = document.getElementById("teacher-observer-period");
      const typeEl = document.getElementById("teacher-observer-type");
      const descEl = document.getElementById("teacher-observer-description");
      const actionEl = document.getElementById("teacher-observer-action");
      const reqEl = document.getElementById("teacher-observer-request-sign");

      const period = Number(periodEl?.value) || 1;
      const typeTitle = String(typeEl?.value || "").trim();
      const description = String(descEl?.value || "").trim();
      const action = String(actionEl?.value || "").trim();
      const signatureRequested = Boolean(reqEl?.checked);

      if (!typeTitle || !description) {
        alert("Completa al menos Tipo y Descripción");
        return;
      }

      const isoDate = getFilterDate();
      const formattedDate = (() => {
        if (!isoDate) return formatDate(new Date());
        const [yyyy, mm, dd] = isoDate.split("-");
        if (yyyy && mm && dd) {
          return `${dd}-${mm}-${yyyy}`;
        }
        return formatDate(new Date());
      })();

      const record = {
        period,
        typeTitle,
        description,
        date: formattedDate,
        action,
        anota: "PROF. CIFUENTES",
        guardianName: "",
        guardianMeta: "",
        guardianObs: "",
        studentName: student.name,
        studentMeta: "",
        studentObs: "",
        signatureRequested,
        studentSigned: false,
      };

      const all = loadRecords(student);
      const next = [record, ...all];
      saveRecords(student, next);

      if (periodEl) periodEl.value = "1";
      if (typeEl) typeEl.value = "";
      if (descEl) descEl.value = "";
      if (actionEl) actionEl.value = "";
      if (reqEl) reqEl.checked = false;

      closeModal();
      currentPage = 1;
      renderPage();
    });
    saveBtn.dataset.bound = "1";
  }

  if (!studentSelect.dataset.bound) {
    studentSelect.addEventListener("change", () => {
      selectedIndex = Number(studentSelect.value) || 0;
      currentPage = 1;
      renderPage();
    });
    studentSelect.dataset.bound = "1";
  }

  if (prevBtn && !prevBtn.dataset.bound) {
    prevBtn.addEventListener("click", () => {
      if (currentPage > 1) {
        currentPage -= 1;
        renderPage();
      }
    });
    prevBtn.dataset.bound = "1";
  }

  if (nextBtn && !nextBtn.dataset.bound) {
    nextBtn.addEventListener("click", () => {
      currentPage += 1;
      renderPage();
    });
    nextBtn.dataset.bound = "1";
  }

  renderPage();
}

function renderStudentGrades() {
  const student = getStudentProfile();
  const tbody = document.getElementById("subjects-body");
  if (!tbody) return;

  const searchInput = document.getElementById("grades-search");
  const periodSelect = document.getElementById("grades-period");
  const pageSizeSelect = document.getElementById("grades-page-size");
  const prevBtn = document.getElementById("grades-prev");
  const nextBtn = document.getElementById("grades-next");
  const pageInfo = document.getElementById("grades-page-info");

  const normalize = (v) => String(v || "").trim();
  const normalizeLower = (v) => normalize(v).toLowerCase();

  const state = (renderStudentGrades._state ||= { page: 1 });

  const allActivities = student.subjects.flatMap((s) => s.activities || []);
  const periods = Array.from(new Set(allActivities.map((a) => normalize(a.period)).filter(Boolean)));

  const ensureOptions = () => {
    if (!periodSelect) return;
    const existing = new Set(Array.from(periodSelect.options).map((o) => o.value));
    periods.forEach((p) => {
      if (existing.has(p)) return;
      const opt = document.createElement("option");
      opt.value = p;
      opt.textContent = p;
      periodSelect.appendChild(opt);
    });
  };

  const avg = (nums) => {
    const clean = nums.filter((n) => typeof n === "number" && !Number.isNaN(n));
    if (!clean.length) return null;
    return clean.reduce((a, b) => a + b, 0) / clean.length;
  };

  const calcComponentAvg = (subject, type, period) => {
    const activities = subject.activities || [];
    const filtered = activities.filter((a) => {
      const matchesType = normalize(a.type).toLowerCase() === normalize(type).toLowerCase();
      const matchesPeriod = period ? normalize(a.period) === period : true;
      return matchesType && matchesPeriod;
    });
    return avg(filtered.map((a) => Number(a.score)));
  };

  const applyFilters = (subjects) => {
    const q = normalizeLower(searchInput?.value);
    if (!q) return subjects;
    return subjects.filter((s) => {
      return normalizeLower(s.name).includes(q) || normalizeLower(s.teacher).includes(q);
    });
  };

  const render = () => {
    const selectedPeriod = periodSelect?.value || "";
    const periodLabel = selectedPeriod || "Todos";

    const pageSize = Number(pageSizeSelect?.value || 10);
    const filtered = applyFilters(student.subjects);
    const total = filtered.length;
    const totalPages = Math.max(1, Math.ceil(total / pageSize));
    state.page = Math.min(Math.max(1, state.page), totalPages);

    const start = (state.page - 1) * pageSize;
    const pageItems = filtered.slice(start, start + pageSize);

    tbody.innerHTML = "";
    pageItems.forEach((subject) => {
      const cognitive = calcComponentAvg(subject, "Cognitiva", selectedPeriod);
      const procedural = calcComponentAvg(subject, "Procedimental", selectedPeriod);
      const propositional = calcComponentAvg(subject, "Propositiva", selectedPeriod);

      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td>${subject.name}</td>
        <td>${subject.teacher}</td>
        <td>${periodLabel}</td>
        <td>${cognitive == null ? "-" : cognitive.toFixed(1)}</td>
        <td>${procedural == null ? "-" : procedural.toFixed(1)}</td>
        <td>${propositional == null ? "-" : propositional.toFixed(1)}</td>
        <td>${subject.score.toFixed(1)}</td>
        <td><button class="btn btn-outline" type="button">Ver</button></td>
      `;
      tr.querySelector("button")?.addEventListener("click", () => {
        const url = `subject-grades-student.html?subject=${encodeURIComponent(subject.name)}&period=${encodeURIComponent(selectedPeriod)}`;
        window.location.href = url;
      });
      tbody.appendChild(tr);
    });

    if (pageInfo) pageInfo.textContent = `Página ${state.page} de ${totalPages} · ${total} materia(s)`;
    if (prevBtn) prevBtn.disabled = state.page <= 1;
    if (nextBtn) nextBtn.disabled = state.page >= totalPages;
  };

  ensureOptions();

  const onFilterChange = () => {
    state.page = 1;
    render();
  };

  if (searchInput && !searchInput.dataset.bound) {
    searchInput.addEventListener("input", onFilterChange);
    searchInput.dataset.bound = "1";
  }

  if (periodSelect && !periodSelect.dataset.bound) {
    periodSelect.addEventListener("change", onFilterChange);
    periodSelect.dataset.bound = "1";
  }

  if (pageSizeSelect && !pageSizeSelect.dataset.bound) {
    pageSizeSelect.addEventListener("change", onFilterChange);
    pageSizeSelect.dataset.bound = "1";
  }

  if (prevBtn && !prevBtn.dataset.bound) {
    prevBtn.addEventListener("click", () => {
      state.page = Math.max(1, state.page - 1);
      render();
    });
    prevBtn.dataset.bound = "1";
  }

  if (nextBtn && !nextBtn.dataset.bound) {
    nextBtn.addEventListener("click", () => {
      state.page = state.page + 1;
      render();
    });
    nextBtn.dataset.bound = "1";
  }

  render();
}

function renderStudentSubjectGrades() {
  const student = getStudentProfile();
  const params = new URLSearchParams(window.location.search);
  const subjectName = params.get("subject");
  const periodParam = params.get("period");

  const normalize = (value) => String(value || "").trim();
  const normalizeLower = (value) => normalize(value).toLowerCase();

  const subject = student.subjects.find((s) => normalizeLower(s.name) === normalizeLower(subjectName)) || student.subjects[0];

  const titleEl = document.getElementById("subject-grades-title");
  if (titleEl) {
    if (subject) {
      const base = `Notas · ${subject.name}`;
      titleEl.textContent = periodParam ? `${base} (${periodParam})` : base;
    } else {
      titleEl.textContent = "Detalle de notas";
    }
  }

  if (!subject) return;

  const infoName = document.getElementById("subject-grades-name");
  const infoTeacher = document.getElementById("subject-grades-teacher");
  const infoScore = document.getElementById("subject-grades-score");
  const infoCount = document.getElementById("subject-grades-count");
  const infoLastPeriod = document.getElementById("subject-grades-last-period");
  const periodsContainer = document.getElementById("subject-grades-periods");
  const emptyState = document.getElementById("subject-grades-empty");
  if (!periodsContainer) return;

  const activities = Array.isArray(subject.activities) ? subject.activities : [];

  const average = (values) => {
    const valid = values.filter((val) => typeof val === "number" && !Number.isNaN(val));
    if (!valid.length) return null;
    return valid.reduce((sum, val) => sum + val, 0) / valid.length;
  };

  const allPeriods = [];
  activities.forEach((activity) => {
    const label = normalize(activity.period) || "Sin periodo";
    if (!allPeriods.includes(label)) allPeriods.push(label);
  });

  if (infoName) infoName.textContent = subject.name || "-";
  if (infoTeacher) infoTeacher.textContent = subject.teacher || "Docente asignado";
  const globalAvg = subject.score ?? average(activities.map((a) => Number(a.score)));
  if (infoScore) infoScore.textContent = globalAvg != null ? Number(globalAvg).toFixed(1) : "-";
  if (infoCount) infoCount.textContent = String(activities.length);
  if (infoLastPeriod) infoLastPeriod.textContent = allPeriods.at(-1) || "-";

  const periodFilter = (() => {
    const value = normalize(periodParam);
    if (!value) return "";
    if (value.toLowerCase() === "todos") return "";
    return value;
  })();

  const filteredActivities = periodFilter
    ? activities.filter((activity) => normalize(activity.period) === periodFilter)
    : activities;

  periodsContainer.innerHTML = "";
  if (!filteredActivities.length) {
    if (emptyState) emptyState.style.display = "block";
    return;
  }
  if (emptyState) emptyState.style.display = "none";

  const periodGroups = [];
  filteredActivities.forEach((activity) => {
    const label = normalize(activity.period) || "Sin periodo";
    let entry = periodGroups.find((group) => group.label === label);
    if (!entry) {
      entry = { label, activities: [] };
      periodGroups.push(entry);
    }
    entry.activities.push(activity);
  });

  periodGroups.forEach((group) => {
    const block = document.createElement("article");
    block.style.border = "1px solid var(--border)";
    block.style.borderRadius = "1rem";
    block.style.padding = "1rem";
    block.style.background = "#fff";

    const header = document.createElement("header");
    header.className = "flex-between";
    header.style.gap = "0.75rem";
    header.innerHTML = `
      <div>
        <h3 style="margin:0;">${group.label}</h3>
        <p style="color:var(--muted); margin:0.25rem 0 0;">
          ${group.activities.length} actividad${group.activities.length === 1 ? "" : "es"} evaluada${group.activities.length === 1 ? "" : "s"}.
        </p>
      </div>
    `;
    block.appendChild(header);

    const table = document.createElement("div");
    table.className = "table-wrapper";
    table.innerHTML = `
      <table class="table" style="table-layout:fixed; width:100%;">
        <colgroup>
          <col style="width:20%;">
          <col style="width:30%;">
          <col style="width:15%;">
          <col style="width:10%;">
          <col style="width:25%;">
        </colgroup>
        <thead>
          <tr>
            <th>Actividad</th>
            <th>Descripción</th>
            <th>Tipo</th>
            <th>Nota</th>
            <th>Observaciones del docente</th>
          </tr>
        </thead>
        <tbody>
          ${group.activities
            .map(
              (activity) => `
                <tr>
                  <td>${activity.activity || "-"}</td>
                  <td>${activity.description || "-"}</td>
                  <td>${activity.type || "-"}</td>
                  <td>${activity.score != null ? Number(activity.score).toFixed(1) : "-"}</td>
                  <td>${activity.teacherNote || "-"}</td>
                </tr>
              `,
            )
            .join("")}
        </tbody>
      </table>
    `;

    block.appendChild(table);
    periodsContainer.appendChild(block);
  });
}

function renderStudentSubjectActivities() {
  const student = getStudentProfile();
  const params = new URLSearchParams(window.location.search);
  const subjectName = params.get("subject");

  const subject = student.subjects.find((s) => s.name === subjectName) || student.subjects[0];
  const title = document.getElementById("subject-activities-title");
  if (title) title.textContent = subject ? `Actividades · ${subject.name}` : "Actividades";
  if (!subject) return;

  const infoName = document.getElementById("subject-info-name");
  const infoTeacher = document.getElementById("subject-info-teacher");
  const infoScore = document.getElementById("subject-info-score");
  const infoCount = document.getElementById("subject-info-count");
  const infoSubmitted = document.getElementById("subject-info-submitted");
  const periodsContainer = document.getElementById("subject-periods");
  const tabsContainer = document.getElementById("subject-period-tabs");
  const emptyState = document.getElementById("subject-periods-empty");

  if (!periodsContainer) return;

  const activities = subject.activities || [];
  const normalize = (value) => String(value || "").trim();
  const grouped = [];

  activities.forEach((activity) => {
    const periodLabel = normalize(activity.period) || "Sin periodo";
    let entry = grouped.find((group) => group.label === periodLabel);
    if (!entry) {
      entry = { label: periodLabel, activities: [] };
      grouped.push(entry);
    }
    entry.activities.push(activity);
  });

  const submittedCount = activities.filter((activity) => getActivitySubmission(subject.name, activity.activity)).length;
  if (infoName) infoName.textContent = subject.name || "-";
  if (infoTeacher) infoTeacher.textContent = subject.teacher || "Docente asignado";
  if (infoScore) infoScore.textContent = subject.score != null ? Number(subject.score).toFixed(1) : "-";
  if (infoCount) infoCount.textContent = String(activities.length);
  if (infoSubmitted) infoSubmitted.textContent = String(submittedCount);

  const uploadModal = document.getElementById("activity-upload-modal");
  const uploadForm = document.getElementById("activity-upload-form");
  const uploadFiles = document.getElementById("activity-upload-files");
  const uploadComment = document.getElementById("activity-upload-comment");
  const uploadPreview = document.getElementById("activity-upload-preview");
  const modalCloseBtn = document.getElementById("activity-modal-close");
  const modalCancelBtn = document.getElementById("activity-upload-cancel");
  const modalTitle = document.getElementById("activity-modal-title");
  const modalSubjectLabel = document.getElementById("activity-modal-subject");

  const formatBytes = (bytes) => {
    if (!bytes) return "0 KB";
    const units = ["B", "KB", "MB", "GB"];
    let value = bytes;
    let unitIndex = 0;
    while (value >= 1024 && unitIndex < units.length - 1) {
      value /= 1024;
      unitIndex += 1;
    }
    return `${value.toFixed(value >= 10 || unitIndex === 0 ? 0 : 1)} ${units[unitIndex]}`;
  };

  const renderFileList = (files, options = {}) => {
    if (!files?.length) {
      return `<p style="color:var(--muted); margin:0;">${options.emptyLabel || "Sin archivos."}</p>`;
    }
    return `
      <ul class="list" style="margin-top:0.25rem;">
        ${files
          .map(
            (file) => `
              <li>
                ${
                  file.dataUrl
                    ? `<a href="${file.dataUrl}" download="${file.name}" style="color:var(--primary); text-decoration:none;">${file.name}</a>`
                    : `<strong>${file.name}</strong>`
                }
                <span style="color:var(--muted);"> · ${formatBytes(file.size)}</span>
              </li>
            `,
          )
          .join("")}
      </ul>
    `;
  };

  const renderMaterials = (materials) => {
    if (!materials?.length) {
      return `<p style="color:var(--muted); margin:0;">El profesor no ha adjuntado archivos.</p>`;
    }
    return `
      <details class="materials-card" style="margin:0; border:1px solid var(--border); border-radius:0.75rem; background:#f6f8fb; padding:0.75rem;">
        <summary style="list-style:none; cursor:pointer; display:flex; align-items:center; justify-content:space-between; gap:0.75rem; font-weight:600;">
          <span>Materiales del profesor (${materials.length})</span>
          <span style="font-size:0.85rem; color:var(--muted);">Mostrar / ocultar</span>
        </summary>
        <div style="margin-top:0.75rem;">
          <ul class="list" style="margin:0;">
            ${materials
              .map(
                (material, index) => `
                  <li>
                    <a href="${material.url || "#"}" download target="_blank" rel="noopener" style="color:var(--primary); text-decoration:none;">
                      ${material.title || `Archivo ${index + 1}`}
                    </a>
                    <span style="display:block; color:var(--muted); font-size:0.85rem;">${material.type || "Archivo"}</span>
                  </li>
                `,
              )
              .join("")}
          </ul>
        </div>
      </details>
    `;
  };

  const renderTabs = () => {
    if (!tabsContainer) return;
    tabsContainer.innerHTML = "";
    const activeLabel = getActivePeriod();
    grouped.forEach((group) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.textContent = group.label;
      btn.style.border = "1px solid var(--border)";
      btn.style.borderRadius = "999px";
      btn.style.padding = "0.4rem 0.9rem";
      btn.style.fontWeight = "500";
      btn.style.background = group.label === activeLabel ? "var(--primary)" : "#fff";
      btn.style.color = group.label === activeLabel ? "#fff" : "var(--text)";
      btn.style.cursor = "pointer";
      btn.addEventListener("click", () => {
        setActivePeriod(group.label);
        renderTabs();
        renderPeriods();
      });
      tabsContainer.appendChild(btn);
    });
  };

  const renderEvidenceBlock = (submission) => {
    const files = submission?.files;
    if (!files?.length) {
      return `<p style="color:var(--muted); margin:0;">Aún no has subido archivos.</p>`;
    }
    return `
      <details class="materials-card" style="margin:0; border:1px solid var(--border); border-radius:0.75rem; background:#f0f5ff; padding:0.75rem;">
        <summary style="list-style:none; cursor:pointer; display:flex; align-items:center; justify-content:space-between; gap:0.75rem; font-weight:600;">
          <span>Evidencias enviadas (${files.length})</span>
          <span style="font-size:0.85rem; color:var(--muted);">Mostrar / ocultar</span>
        </summary>
        <div style="margin-top:0.75rem;">
          ${
            submission?.comment
              ? `<p style="margin:0 0 0.5rem; color:var(--muted); font-size:0.9rem;">${submission.comment}</p>`
              : ""
          }
          ${renderFileList(files)}
        </div>
      </details>
    `;
  };

  const modalState = {
    activity: null,
    baseFiles: [],
  };

  const stateRegistry = (renderStudentSubjectActivities._state ||= {});
  const subjectState = (stateRegistry[subject.name] ||= { activePeriod: "" });

  const getActivePeriod = () => {
    if (!subjectState.activePeriod || !grouped.find((g) => g.label === subjectState.activePeriod)) {
      subjectState.activePeriod = grouped[0]?.label || "";
    }
    return subjectState.activePeriod;
  };

  const setActivePeriod = (label) => {
    subjectState.activePeriod = label;
  };

  const toggleModal = (open) => {
    if (!uploadModal) return;
    uploadModal.style.display = open ? "block" : "none";
    uploadModal.setAttribute("aria-hidden", open ? "false" : "true");
    if (!open && uploadForm) {
      uploadForm.reset();
      modalState.baseFiles = [];
      if (uploadPreview) uploadPreview.innerHTML = "";
    }
  };

  const refreshPreview = () => {
    if (!uploadPreview) return;
    const selectedFiles = Array.from(uploadFiles?.files || []);
    if (selectedFiles.length) {
      uploadPreview.innerHTML = renderFileList(
        selectedFiles.map((file) => ({ name: file.name, size: file.size })),
        { emptyLabel: "Sin archivos seleccionados." },
      );
      return;
    }
    uploadPreview.innerHTML = renderFileList(modalState.baseFiles, { emptyLabel: "Sin archivos seleccionados." });
  };

  const openUploadModal = (activity) => {
    modalState.activity = activity;
    const existing = getActivitySubmission(subject.name, activity.activity);
    modalState.baseFiles = existing?.files || [];
    if (uploadComment) uploadComment.value = existing?.comment || "";
    if (uploadFiles) uploadFiles.value = "";
    if (modalTitle) modalTitle.textContent = `Subir evidencia · ${activity.activity}`;
    if (modalSubjectLabel) modalSubjectLabel.textContent = subject.name;
    refreshPreview();
    toggleModal(true);
  };

  const readFiles = (fileList) =>
    Promise.all(
      Array.from(fileList).map(
        (file) =>
          new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () =>
              resolve({
                name: file.name,
                size: file.size,
                type: file.type,
                dataUrl: String(reader.result || ""),
                uploadedAt: new Date().toISOString(),
              });
            reader.onerror = () => reject(new Error("No se pudo leer el archivo."));
            reader.readAsDataURL(file);
          }),
      ),
    );

  const renderPeriods = () => {
    periodsContainer.innerHTML = "";
    if (!grouped.length) {
      if (emptyState) emptyState.style.display = "block";
      return;
    }
    if (emptyState) emptyState.style.display = "none";

    const activeLabel = getActivePeriod();
    const group = grouped.find((entry) => entry.label === activeLabel);
    if (!group) {
      if (emptyState) emptyState.style.display = "block";
      return;
    }

    const block = document.createElement("div");
    block.style.display = "flex";
    block.style.flexDirection = "column";
    block.style.gap = "1rem";

    const list = document.createElement("div");
    list.className = "list";
    list.style.marginTop = "1rem";

    group.activities.forEach((activity) => {
      const submission = getActivitySubmission(subject.name, activity.activity);
      const delivered = Boolean(submission);
      const scoreValue = delivered
        ? activity.score != null
          ? Number(activity.score).toFixed(1)
          : "-"
        : "0.0";
      const statusClass = delivered ? "status-green" : "status-red";
      const statusLabel = delivered ? "Entregado" : "Pendiente";
      const teacherNote = activity.teacherNote ? `<p style="color:var(--muted); margin-top:0.35rem;">${activity.teacherNote}</p>` : "";

      const row = document.createElement("article");
      row.style.border = "1px solid var(--border)";
      row.style.borderRadius = "0.8rem";
      row.style.padding = "1rem";
      row.style.background = "var(--surface)";
      row.innerHTML = `
        <div class="flex-between" style="gap:0.75rem; flex-wrap:wrap;">
          <div>
            <strong style="font-size:1rem;">${activity.activity}</strong>
            <p style="margin:0.35rem 0 0; color:var(--muted);">${activity.description || "-"}</p>
            ${teacherNote}
          </div>
          <div style="text-align:right;">
            <p style="margin:0; color:var(--muted);">Tipo · ${activity.type || "-"}</p>
            <p style="margin:0.15rem 0 0; color:var(--muted);">Nota · ${scoreValue}</p>
            <span class="status-badge ${statusClass}" style="margin-top:0.35rem; display:inline-block;">${statusLabel}</span>
          </div>
        </div>
        <div class="grid" style="margin-top:1rem; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap:0.75rem;">
          <div>
            ${renderMaterials(activity.materials)}
          </div>
          <div>
            ${renderEvidenceBlock(submission)}
          </div>
          <div style="display:flex; flex-direction:column; gap:0.5rem; align-items:flex-end;">
            <p class="label" style="margin-bottom:0.25rem; width:100%; text-align:right;">Acciones</p>
            <button class="btn" type="button" data-upload style="min-width:0; padding:0.65rem 1.25rem;">Subir solución</button>
          </div>
        </div>
      `;

      row.querySelector("[data-upload]")?.addEventListener("click", () => openUploadModal(activity));
      list.appendChild(row);
    });

    block.appendChild(list);
    periodsContainer.appendChild(block);
  };

  renderTabs();
  renderPeriods();

  if (uploadFiles && !uploadFiles.dataset.bound) {
    uploadFiles.addEventListener("change", refreshPreview);
    uploadFiles.dataset.bound = "1";
  }

  const closeModal = () => toggleModal(false);
  modalCloseBtn?.addEventListener("click", closeModal);
  modalCancelBtn?.addEventListener("click", closeModal);
  uploadModal?.addEventListener("click", (event) => {
    if (event.target === uploadModal) closeModal();
  });

  uploadForm?.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!modalState.activity) return;

    let filesPayload = modalState.baseFiles;
    const hasNewFiles = uploadFiles?.files?.length;
    if (hasNewFiles) {
      try {
        filesPayload = await readFiles(uploadFiles.files);
      } catch (error) {
        console.error(error);
        alert("No se pudieron leer los archivos seleccionados.");
        return;
      }
    }

    if (!filesPayload.length) {
      alert("Selecciona al menos un archivo para subir.");
      return;
    }

    const payload = {
      comment: uploadComment?.value?.trim() || "",
      files: filesPayload,
      updatedAt: new Date().toISOString(),
    };

    setActivitySubmission(subject.name, modalState.activity.activity, payload);
    toggleModal(false);
    renderPeriods();
  });

  document.addEventListener(
    "keydown",
    (event) => {
      if (event.key === "Escape" && uploadModal?.style.display === "block") {
        toggleModal(false);
      }
    },
    { once: true },
  );
}

function renderStudentPayments() {
  const base = mockData.students[0];
  const student = getStudentProfile();

  const printerIcon = `
    <svg class="action-icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M6 9V2h12v7" />
      <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
      <path d="M6 14h12v8H6z" />
    </svg>
  `;

  const whatsappIcon = `
    <svg class="action-icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" aria-hidden="true">
      <path fill="currentColor" d="M19.11 17.59c-.24-.12-1.4-.69-1.62-.77-.22-.08-.38-.12-.54.12-.16.24-.62.77-.76.93-.14.16-.28.18-.52.06-.24-.12-1-.37-1.9-1.18-.7-.62-1.18-1.4-1.32-1.64-.14-.24-.02-.37.1-.49.11-.11.24-.28.36-.42.12-.14.16-.24.24-.4.08-.16.04-.3-.02-.42-.06-.12-.54-1.3-.74-1.78-.19-.46-.39-.4-.54-.41-.14-.01-.3-.01-.46-.01-.16 0-.42.06-.64.3-.22.24-.84.82-.84 2s.86 2.32.98 2.48c.12.16 1.69 2.58 4.1 3.62.57.25 1.01.4 1.36.51.57.18 1.09.15 1.5.09.46-.07 1.4-.57 1.6-1.12.2-.55.2-1.03.14-1.12-.06-.09-.22-.14-.46-.26z"/>
      <path fill="currentColor" d="M16.02 3C8.84 3 3 8.84 3 16.02c0 2.29.6 4.54 1.74 6.52L3 29l6.67-1.69a13 13 0 0 0 6.35 1.62h.01C23.2 28.93 29 23.2 29 16.02 29 8.84 23.2 3 16.02 3zm0 23.44h-.01c-2.08 0-4.12-.56-5.9-1.62l-.42-.25-3.96 1 1.06-3.86-.27-.4a11.44 11.44 0 0 1-1.86-6.29C4.66 9.6 9.6 4.66 16.02 4.66c6.41 0 11.32 4.94 11.32 11.36 0 6.41-4.91 11.42-11.32 11.42z"/>
    </svg>
  `;

  const parseDate = (value) => {
    if (!value) return null;
    const d = new Date(value);
    return Number.isNaN(d.getTime()) ? null : d;
  };

  const formatDisplayDate = (iso) => {
    const d = parseDate(iso);
    if (!d) return iso;
    return d
      .toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      })
      .replace(/\./g, "");
  };

  const normalize = (str) => String(str || "").trim().toLowerCase();

  const chargesBody = document.getElementById("charges-body");
  if (chargesBody) {
    const searchInput = document.getElementById("charges-search");
    const statusSelect = document.getElementById("charges-status");
    const fromInput = document.getElementById("charges-from");
    const toInput = document.getElementById("charges-to");
    const pageSizeSelect = document.getElementById("charges-page-size");
    const prevBtn = document.getElementById("charges-prev");
    const nextBtn = document.getElementById("charges-next");
    const pageInfo = document.getElementById("charges-page-info");

    const state = (renderStudentPayments._state ||= { page: 1 });

    const getCharges = () => {
      const saved = getStudentProfile();
      const charges =
        Array.isArray(saved.accountCharges) && saved.accountCharges.length
          ? saved.accountCharges
          : base.accountCharges || [];
      return charges
        .map((c) => {
          const dateISO = c.dateISO || parseDateToISO(c.date);
          const deadlineISO = c.deadlineISO || parseDateToISO(c.deadline);
          return {
            ...c,
            dateISO,
            deadlineISO,
            dateDisplay: c.dateDisplay || formatDisplayDate(dateISO),
            deadlineDisplay: c.deadlineDisplay || formatDisplayDate(deadlineISO),
          };
        })
        .sort((a, b) => (b.dateISO || "").localeCompare(a.dateISO || ""));
    };

    const applyFilters = (charges) => {
      const q = normalize(searchInput?.value);
      const status = statusSelect?.value || "";
      const from = parseDate(fromInput?.value);
      const to = parseDate(toInput?.value);

      return charges.filter((c) => {
        const conceptLabel = c.period ? `${c.concept} (${c.period})` : c.concept;
        const matchesQuery = q ? normalize(conceptLabel).includes(q) : true;
        const matchesStatus = status ? c.status === status : true;

        if (!from && !to) return matchesQuery && matchesStatus;

        const chargeDate = parseDate(c.dateISO || c.date);
        if (!chargeDate) return matchesQuery && matchesStatus;

        const afterFrom = from ? chargeDate >= from : true;
        const beforeTo = to ? chargeDate <= to : true;
        return matchesQuery && matchesStatus && afterFrom && beforeTo;
      });
    };

    const renderTable = () => {
      const pageSize = Number(pageSizeSelect?.value || 10);
      const filtered = applyFilters(getCharges());
      const total = filtered.length;
      const totalPages = Math.max(1, Math.ceil(total / pageSize));
      state.page = Math.min(Math.max(1, state.page), totalPages);

      const start = (state.page - 1) * pageSize;
      const pageItems = filtered.slice(start, start + pageSize);

      chargesBody.innerHTML = "";
      pageItems.forEach((c) => {
        const tr = document.createElement("tr");
        const canPrint = c.status === "Pagado" || c.status === "Pendiente";
        const conceptLabel = c.period ? `${c.concept} (${c.period})` : c.concept;
        const dateLabel = c.dateDisplay || c.date;
        const deadlineLabel = c.deadlineDisplay || c.deadline || "-";
        const amount = Number(c.amount) || 0;
        const discount = Number(c.discount) || 0;
        const paid = Number(c.paid) || 0;
        const remaining = Math.max(0, amount - discount - paid);
        const amountLabel = amount.toLocaleString("es-CO", { style: "currency", currency: "COP" });
        const discountLabel = discount.toLocaleString("es-CO", { style: "currency", currency: "COP" });
        const paidLabel = paid.toLocaleString("es-CO", { style: "currency", currency: "COP" });
        const remainingLabel = remaining.toLocaleString("es-CO", { style: "currency", currency: "COP" });
        tr.innerHTML = `
          <td>${dateLabel}</td>
          <td>${conceptLabel}</td>
          <td>${deadlineLabel}</td>
          <td>${amountLabel}</td>
          <td>${discountLabel}</td>
          <td>${paidLabel}</td>
          <td>${remainingLabel}</td>
          <td><span class="status-badge ${c.status === "Pagado" ? "status-green" : "status-red"}">${c.status}</span></td>
          <td>${
            canPrint
              ? `<button class="action-btn print-charge" type="button" title="Imprimir" aria-label="Imprimir" data-label="${conceptLabel}">${printerIcon}</button>`
              : "-"
          }</td>
        `;
        chargesBody.appendChild(tr);
      });

      document.querySelectorAll(".print-charge").forEach((btn) => {
        btn.addEventListener("click", () => {
          const label = btn.dataset.label || "Recibo";
          alert(`Imprimiendo recibo: ${label}`);
          window.print();
        });
      });

      if (pageInfo) pageInfo.textContent = `Página ${state.page} de ${totalPages} · ${total} registro(s)`;
      if (prevBtn) prevBtn.disabled = state.page <= 1;
      if (nextBtn) nextBtn.disabled = state.page >= totalPages;
    };

    const onFilterChange = () => {
      state.page = 1;
      renderTable();
    };

    if (searchInput && !searchInput.dataset.bound) {
      searchInput.addEventListener("input", onFilterChange);
      searchInput.dataset.bound = "1";
    }
    if (statusSelect && !statusSelect.dataset.bound) {
      statusSelect.addEventListener("change", onFilterChange);
      statusSelect.dataset.bound = "1";
    }
    if (fromInput && !fromInput.dataset.bound) {
      fromInput.addEventListener("change", onFilterChange);
      fromInput.dataset.bound = "1";
    }
    if (toInput && !toInput.dataset.bound) {
      toInput.addEventListener("change", onFilterChange);
      toInput.dataset.bound = "1";
    }
    if (pageSizeSelect && !pageSizeSelect.dataset.bound) {
      pageSizeSelect.addEventListener("change", onFilterChange);
      pageSizeSelect.dataset.bound = "1";
    }
    if (prevBtn && !prevBtn.dataset.bound) {
      prevBtn.addEventListener("click", () => {
        state.page = Math.max(1, state.page - 1);
        renderTable();
      });
      prevBtn.dataset.bound = "1";
    }
    if (nextBtn && !nextBtn.dataset.bound) {
      nextBtn.addEventListener("click", () => {
        state.page = state.page + 1;
        renderTable();
      });
      nextBtn.dataset.bound = "1";
    }

    renderTable();
  }
}

const ACTIVITY_SUBMISSIONS_KEY = "talentos360.studentActivities";
const DEFAULT_ACTIVITY_SUBMISSIONS = {
  Matemáticas: {
    "Quiz funciones": {
      comment: "Se adjunta borrador y versión final.",
      updatedAt: "2025-02-15T10:30:00.000Z",
      files: [
        {
          name: "quiz-funciones.pdf",
          size: 245760,
          type: "application/pdf",
          dataUrl: "",
          uploadedAt: "2025-02-15T10:30:00.000Z",
        },
      ],
    },
    "Proyecto modelación": {
      comment: "Propuesta preliminar con gráficos y explicación.",
      updatedAt: "2025-02-20T15:45:00.000Z",
      files: [
        {
          name: "proyecto-modelacion.zip",
          size: 524288,
          type: "application/zip",
          dataUrl: "",
          uploadedAt: "2025-02-20T15:45:00.000Z",
        },
      ],
    },
  },
};

const TEACHER_ATTENDANCE_KEY = "talentos360.teacherAttendance";

function getTeacherAttendanceStore() {
  try {
    const raw = localStorage.getItem(TEACHER_ATTENDANCE_KEY);
    if (!raw) return {};
    return JSON.parse(raw) || {};
  } catch {
    return {};
  }
}

function setTeacherAttendanceStore(store) {
  localStorage.setItem(TEACHER_ATTENDANCE_KEY, JSON.stringify(store));
}

function getTeacherAttendanceRecord(courseKey, dateKey) {
  const store = getTeacherAttendanceStore();
  const record = store?.[courseKey]?.[dateKey];
  return record ? { ...record } : {};
}

function saveTeacherAttendanceRecord(courseKey, dateKey, payload) {
  const store = getTeacherAttendanceStore();
  if (!store[courseKey]) store[courseKey] = {};
  store[courseKey][dateKey] = { ...payload };
  setTeacherAttendanceStore(store);
}

function getStudentActivitySubmissions() {
  try {
    const saved = localStorage.getItem(ACTIVITY_SUBMISSIONS_KEY);
    return saved ? JSON.parse(saved) : {};
  } catch {
    return {};
  }
}

function saveStudentActivitySubmissions(data) {
  localStorage.setItem(ACTIVITY_SUBMISSIONS_KEY, JSON.stringify(data));
}

function getActivitySubmission(subjectName, activityName) {
  const submissions = getStudentActivitySubmissions();
  const stored = submissions?.[subjectName]?.[activityName];
  if (stored) return stored;
  return DEFAULT_ACTIVITY_SUBMISSIONS?.[subjectName]?.[activityName] || null;
}

function setActivitySubmission(subjectName, activityName, payload) {
  const submissions = getStudentActivitySubmissions();
  if (!submissions[subjectName]) submissions[subjectName] = {};
  submissions[subjectName][activityName] = payload;
  saveStudentActivitySubmissions(submissions);
}

function getStudentProfile() {
  const base = mockData.students[0];
  try {
    const raw = localStorage.getItem("talentos360.studentProfile");
    if (!raw) return base;
    const saved = JSON.parse(raw);
    return {
      ...base,
      ...saved,
      parents: {
        ...base.parents,
        ...(saved.parents || {}),
      },
    };
  } catch {
    return base;
  }
}

function setSidebarStudentAvatar() {
  const avatarImgs = document.querySelectorAll("img[data-student-avatar]");
  if (!avatarImgs.length) return;
  const student = getStudentProfile();
  const name = student?.name || "Estudiante";
  const avatarUrl =
    (typeof student?.avatar === "string" && student.avatar.trim()) ||
    `https://ui-avatars.com/api/?background=1b4b8c&color=fff&bold=true&name=${encodeURIComponent(name)}&size=128`;

  avatarImgs.forEach((img) => {
    img.src = avatarUrl;
    img.alt = `Avatar de ${name}`;
  });
}

function setupStudentProfile() {
  const form = document.getElementById("student-profile-form");
  const nameInput = document.getElementById("profile-name");
  const gradeInput = document.getElementById("profile-grade");
  const documentInput = document.getElementById("profile-document");
  const documentTypeInput = document.getElementById("profile-document-type");
  const admissionYearInput = document.getElementById("profile-admission-year");
  const siblingsInput = document.getElementById("profile-siblings");
  const siblingsSchoolInput = document.getElementById("profile-siblings-school");
  const motherInput = document.getElementById("profile-mother");
  const motherDocumentInput = document.getElementById("profile-mother-document");
  const motherDocumentTypeInput = document.getElementById("profile-mother-document-type");
  const motherBirthDateInput = document.getElementById("profile-mother-birthdate");
  const fatherInput = document.getElementById("profile-father");
  const fatherDocumentInput = document.getElementById("profile-father-document");
  const fatherDocumentTypeInput = document.getElementById("profile-father-document-type");
  const fatherBirthDateInput = document.getElementById("profile-father-birthdate");
  const contactInput = document.getElementById("profile-contact");
  const avatarInput = document.getElementById("profile-avatar");
  const avatarFileInput = document.getElementById("profile-avatar-file");
  const avatarBtn = document.getElementById("profile-avatar-btn");
  const avatarPreview = document.getElementById("profile-avatar-preview");
  const codeEl = document.getElementById("profile-student-code");
  const schoolEl = document.getElementById("profile-school");
  const gradeSummaryEl = document.getElementById("profile-grade-summary");
  const classroomEl = document.getElementById("profile-classroom");

  const student = getStudentProfile();
  nameInput.value = student.name || "";
  gradeInput.value = student.grade || "";
  documentInput.value = student.document || "";
  if (documentTypeInput) documentTypeInput.value = student.documentType || "";
  if (admissionYearInput) admissionYearInput.value = student.admissionYear ?? "";
  if (siblingsInput) siblingsInput.value = student.siblings ?? "";
  if (siblingsSchoolInput) siblingsSchoolInput.value = student.siblingsInSchool ?? "";
  motherInput.value = student.parents?.mother || "";
  if (motherDocumentInput) motherDocumentInput.value = student.parents?.motherDocument || "";
  if (motherDocumentTypeInput) motherDocumentTypeInput.value = student.parents?.motherDocumentType || "";
  if (motherBirthDateInput) motherBirthDateInput.value = student.parents?.motherBirthDate || "";
  fatherInput.value = student.parents?.father || "";
  if (fatherDocumentInput) fatherDocumentInput.value = student.parents?.fatherDocument || "";
  if (fatherDocumentTypeInput) fatherDocumentTypeInput.value = student.parents?.fatherDocumentType || "";
  if (fatherBirthDateInput) fatherBirthDateInput.value = student.parents?.fatherBirthDate || "";
  contactInput.value = student.parents?.contact || "";
  if (avatarInput) avatarInput.value = student.avatar || "";
  avatarPreview.src = student.avatar || "";

  if (codeEl) codeEl.textContent = student.id || "-";
  if (schoolEl) schoolEl.textContent = student.school || "Talentos 360";
  if (gradeSummaryEl) gradeSummaryEl.textContent = student.grade || "-";
  if (classroomEl) classroomEl.textContent = student.classroom || "-";

  const tabs = Array.from(document.querySelectorAll(".profile-tab"));
  const panels = Array.from(document.querySelectorAll(".profile-panel"));
  const activateTab = (tabKey) => {
    tabs.forEach((btn) => {
      const active = btn.dataset.tab === tabKey;
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-selected", active ? "true" : "false");
    });
    panels.forEach((panel) => {
      const active = panel.dataset.panel === tabKey;
      panel.classList.toggle("active", active);
      if (active) panel.removeAttribute("hidden");
      else panel.setAttribute("hidden", "");
    });
  };

  tabs.forEach((btn) => {
    btn.addEventListener("click", () => activateTab(btn.dataset.tab));
  });

  if (avatarBtn && avatarFileInput) {
    avatarBtn.addEventListener("click", () => avatarFileInput.click());
    avatarFileInput.addEventListener("change", () => {
      const file = avatarFileInput.files?.[0];
      if (!file) return;
      if (!file.type.startsWith("image/")) return;
      if (file.size > 2_000_000) {
        alert("La imagen es muy grande. Máximo 2MB.");
        avatarFileInput.value = "";
        return;
      }

      const reader = new FileReader();
      reader.onload = () => {
        const dataUrl = String(reader.result || "");
        if (avatarInput) avatarInput.value = dataUrl;
        avatarPreview.src = dataUrl || student.avatar || "";
      };
      reader.readAsDataURL(file);
    });
  }

  form?.addEventListener("submit", (e) => {
    e.preventDefault();
    const payload = {
      name: nameInput.value,
      grade: gradeInput.value,
      document: documentInput.value,
      documentType: documentTypeInput?.value || "",
      admissionYear: admissionYearInput?.value ? Number(admissionYearInput.value) : "",
      siblings: siblingsInput?.value ? Number(siblingsInput.value) : "",
      siblingsInSchool: siblingsSchoolInput?.value ? Number(siblingsSchoolInput.value) : "",
      avatar: avatarInput?.value || student.avatar,
      parents: {
        mother: motherInput.value,
        motherDocument: motherDocumentInput?.value || "",
        motherDocumentType: motherDocumentTypeInput?.value || "",
        motherBirthDate: motherBirthDateInput?.value || "",
        father: fatherInput.value,
        fatherDocument: fatherDocumentInput?.value || "",
        fatherDocumentType: fatherDocumentTypeInput?.value || "",
        fatherBirthDate: fatherBirthDateInput?.value || "",
        contact: contactInput.value,
      },
    };

    localStorage.setItem("talentos360.studentProfile", JSON.stringify(payload));
    alert("Perfil actualizado.");
  });
}

function populateList(elementId, data, templateFn) {
  const container = document.getElementById(elementId);
  data.forEach((item) => {
    const li = document.createElement("li");
    li.className = "flex-between";
    li.innerHTML = templateFn(item);
    container.appendChild(li);
  });
}

function renderTeacherDashboard() {
  const { courses } = mockData.teacher;
  const cards = document.getElementById("teacher-courses");
  if (!cards) return;

  cards.innerHTML = "";
  courses.forEach((course) => {
    const card = document.createElement("div");
    card.className = "card";
    const courseValue = `${course.subject} · ${course.grade}`;
    card.innerHTML = `
      <h3>${course.subject}</h3>
      <p><strong>Grado:</strong> ${course.grade}</p>
      <p><strong>Estudiantes:</strong> ${course.students}</p>
    `;

    card.style.cursor = "pointer";
    card.tabIndex = 0;
    card.addEventListener("click", () => {
      window.location.href = `grading-teacher.html?course=${encodeURIComponent(courseValue)}`;
    });
    card.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        window.location.href = `grading-teacher.html?course=${encodeURIComponent(courseValue)}`;
      }
    });

    cards.appendChild(card);
  });

  document.querySelectorAll(".attendance-table input[type='checkbox']").forEach((checkbox) => {
    checkbox.addEventListener("change", () => {
      checkbox.closest("tr").style.background = checkbox.checked ? "rgba(15,157,88,0.08)" : "transparent";
    });
  });
}

function renderTeacherGrading() {
  const { courses, students } = mockData.teacher;
  const studentsBody = document.getElementById("teacher-students");
  const courseSelect = document.getElementById("teacher-course");
  const activitySelect = document.getElementById("teacher-activity");
  const pagination = document.getElementById("teacher-grading-pagination");

  if (!studentsBody || !courseSelect || !activitySelect) return;

  const gradeKey = (studentId, courseValue, activityValue) => {
    return `talentos360.teacherGrades.${studentId}.${encodeURIComponent(courseValue)}.${encodeURIComponent(activityValue)}`;
  };

  const loadGrade = (studentId, courseValue, activityValue) => {
    const raw = localStorage.getItem(gradeKey(studentId, courseValue, activityValue));
    if (!raw) return "";
    return raw;
  };

  const saveGrade = (studentId, courseValue, activityValue, value) => {
    localStorage.setItem(gradeKey(studentId, courseValue, activityValue), String(value));
  };

  const getActivitiesForSubject = (subjectName) => {
    const base = mockData.students?.[0];
    const subject = (base?.subjects || []).find((s) => String(s.name) === String(subjectName));
    const acts = Array.isArray(subject?.activities) ? subject.activities : [];
    const names = acts.map((a) => a.activity).filter(Boolean);
    return names.length ? names : ["Actividad 1", "Actividad 2", "Actividad 3"];
  };

  const setOptions = (select, values) => {
    select.innerHTML = "";
    values.forEach((v) => {
      const opt = document.createElement("option");
      opt.value = v;
      opt.textContent = v;
      select.appendChild(opt);
    });
  };

  const courseOptions = courses.map((c) => `${c.subject} · ${c.grade}`);
  setOptions(courseSelect, courseOptions);

  let selectedCourse = courseOptions[0] || "";
  let selectedActivity = "";
  let currentPage = 1;
  const pageSize = 8;

  const courseFromUrl = (() => {
    try {
      const raw = new URLSearchParams(window.location.search).get("course");
      return raw ? String(raw) : "";
    } catch {
      return "";
    }
  })();

  if (courseFromUrl && courseOptions.includes(courseFromUrl)) {
    selectedCourse = courseFromUrl;
    courseSelect.value = courseFromUrl;
  }

  const parseCourse = (courseValue) => {
    const parts = String(courseValue).split("·").map((p) => p.trim());
    const subject = parts[0] || "";
    const grade = parts[1] || "";
    return { subject, grade };
  };

  const updateActivities = () => {
    const { subject } = parseCourse(selectedCourse);
    const acts = getActivitiesForSubject(subject);
    setOptions(activitySelect, acts);
    selectedActivity = acts[0] || "";
  };

  const renderStudents = () => {
    const { subject, grade } = parseCourse(selectedCourse);
    studentsBody.innerHTML = "";
    if (pagination) pagination.innerHTML = "";

    if (!selectedCourse || !selectedActivity) {
      const tr = document.createElement("tr");
      tr.innerHTML = `<td colspan="6" style="color:var(--muted);">Selecciona materia y actividad</td>`;
      studentsBody.appendChild(tr);
      return;
    }

    const eligible = students.filter((s) => {
      const matchSubject = String(s.subject) === String(subject);
      const matchGrade = grade ? String(s.grade) === String(grade) : true;
      return matchSubject && matchGrade;
    });

    if (!eligible.length) {
      const tr = document.createElement("tr");
      tr.innerHTML = `<td colspan="6" style="color:var(--muted);">Sin estudiantes para esta materia</td>`;
      studentsBody.appendChild(tr);
      return;
    }

    const totalPages = Math.max(1, Math.ceil(eligible.length / pageSize));
    if (currentPage > totalPages) currentPage = totalPages;
    if (currentPage < 1) currentPage = 1;

    const startIndex = (currentPage - 1) * pageSize;
    const pageStudents = eligible.slice(startIndex, startIndex + pageSize);

    pageStudents.forEach((student) => {
      const saved = loadGrade(student.id, selectedCourse, selectedActivity);
      const row = document.createElement("tr");
      row.innerHTML = `
        <td>${student.name}</td>
        <td>${student.document}</td>
        <td>${student.grade}</td>
        <td>${student.subject}</td>
        <td><input class="input" type="number" min="1" max="5" step="0.1" value="${saved || ""}" placeholder="-"/></td>
        <td><button class="btn btn-outline" type="button">Guardar</button></td>
      `;

      const input = row.querySelector("input");
      row.querySelector("button")?.addEventListener("click", () => {
        const value = String(input?.value || "").trim();
        if (!value) {
          alert("Ingresa una nota");
          return;
        }
        const num = Number(value);
        if (Number.isNaN(num) || num < 1 || num > 5) {
          alert("La nota debe estar entre 1.0 y 5.0");
          return;
        }
        saveGrade(student.id, selectedCourse, selectedActivity, num.toFixed(1));
        alert("Nota guardada");
      });

      studentsBody.appendChild(row);
    });

    if (pagination && totalPages > 1) {
      const prevBtn = document.createElement("button");
      prevBtn.className = "btn btn-outline";
      prevBtn.type = "button";
      prevBtn.textContent = "Anterior";
      prevBtn.disabled = currentPage <= 1;

      const nextBtn = document.createElement("button");
      nextBtn.className = "btn btn-outline";
      nextBtn.type = "button";
      nextBtn.textContent = "Siguiente";
      nextBtn.disabled = currentPage >= totalPages;

      const info = document.createElement("div");
      info.style.color = "var(--muted)";
      info.textContent = `Página ${currentPage} de ${totalPages} · ${eligible.length} estudiantes`;

      prevBtn.addEventListener("click", () => {
        if (currentPage > 1) {
          currentPage -= 1;
          renderStudents();
        }
      });

      nextBtn.addEventListener("click", () => {
        if (currentPage < totalPages) {
          currentPage += 1;
          renderStudents();
        }
      });

      pagination.appendChild(prevBtn);
      pagination.appendChild(info);
      pagination.appendChild(nextBtn);
    }
  };

  updateActivities();
  renderStudents();

  if (!courseSelect.dataset.bound) {
    courseSelect.addEventListener("change", () => {
      selectedCourse = courseSelect.value;
      currentPage = 1;
      updateActivities();
      renderStudents();
    });
    courseSelect.dataset.bound = "1";
  }

  if (!activitySelect.dataset.bound) {
    activitySelect.addEventListener("change", () => {
      selectedActivity = activitySelect.value;
      currentPage = 1;
      renderStudents();
    });
    activitySelect.dataset.bound = "1";
  }
}

function renderTeacherUploads() {
  const { courses } = mockData.teacher;

  const uploadCourseSelect = document.getElementById("teacher-upload-course");
  const uploadPeriodSelect = document.getElementById("teacher-upload-period");
  const uploadMaterialInput = document.getElementById("teacher-upload-material");
  const uploadActivityInput = document.getElementById("teacher-upload-activity");
  const uploadSubmitBtn = document.getElementById("teacher-upload-submit");

  const filterCourseSelect = document.getElementById("teacher-uploads-filter-course");
  const filterPeriodSelect = document.getElementById("teacher-uploads-filter-period");
  const materialsBody = document.getElementById("teacher-uploads-materials");
  const activitiesBody = document.getElementById("teacher-uploads-activities");

  if (
    !uploadCourseSelect ||
    !uploadPeriodSelect ||
    !uploadMaterialInput ||
    !uploadActivityInput ||
    !uploadSubmitBtn ||
    !filterCourseSelect ||
    !filterPeriodSelect ||
    !materialsBody ||
    !activitiesBody
  ) {
    return;
  }

  const setOptions = (select, values) => {
    select.innerHTML = "";
    values.forEach((v) => {
      const opt = document.createElement("option");
      opt.value = v;
      opt.textContent = v;
      select.appendChild(opt);
    });
  };

  const courseOptions = courses.map((c) => `${c.subject} · ${c.grade}`);
  setOptions(uploadCourseSelect, courseOptions);
  setOptions(filterCourseSelect, ["", ...courseOptions]);
  filterCourseSelect.querySelector("option")?.setAttribute("label", "Todos");
  filterCourseSelect.querySelector("option")?.setAttribute("value", "");
  filterCourseSelect.querySelector("option") && (filterCourseSelect.querySelector("option").textContent = "Todos");

  const uploadKey = (kind, courseValue, periodValue) => {
    return `talentos360.teacherUploads.${kind}.${encodeURIComponent(courseValue)}.${encodeURIComponent(String(periodValue))}`;
  };

  const uploadMetaKey = (kind, courseValue, periodValue) => {
    return `talentos360.teacherUploadsMeta.${kind}.${encodeURIComponent(courseValue)}.${encodeURIComponent(String(periodValue))}`;
  };

  const loadMeta = (kind, courseValue, periodValue) => {
    const raw = localStorage.getItem(uploadMetaKey(kind, courseValue, periodValue));
    if (!raw) return null;
    try {
      return JSON.parse(raw);
    } catch {
      return null;
    }
  };

  const saveMeta = (kind, courseValue, periodValue, payload) => {
    localStorage.setItem(uploadMetaKey(kind, courseValue, periodValue), JSON.stringify(payload));
  };

  const loadUpload = (kind, courseValue, periodValue) => {
    const raw = localStorage.getItem(uploadKey(kind, courseValue, periodValue));
    if (!raw) return null;
    try {
      return JSON.parse(raw);
    } catch {
      return null;
    }
  };

  const getMockUpload = (kind, courseValue, periodValue) => {
    const uploads = mockData.teacher?.uploads;
    const list = uploads?.[kind];
    if (!Array.isArray(list)) return null;
    const match = list.find((u) => String(u.course) === String(courseValue) && String(u.period) === String(periodValue));
    return match || null;
  };

  const resolveUpload = (kind, courseValue, periodValue) => {
    const meta = loadMeta(kind, courseValue, periodValue) || {};
    if (meta.deleted) return null;
    const base = loadUpload(kind, courseValue, periodValue) || getMockUpload(kind, courseValue, periodValue);
    if (!base) return null;
    const resolved = { ...base };
    if (meta.name) resolved.name = meta.name;
    return resolved;
  };

  const iconDownload = `
    <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path d="M12 3v10" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
      <path d="M8 11l4 4 4-4" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M4 17v3h16v-3" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
    </svg>
  `;

  const iconEdit = `
    <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path d="M12 20h9" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
      <path d="M16.5 3.5a2.121 2.121 0 013 3L8 18l-4 1 1-4 11.5-11.5z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>
  `;

  const iconTrash = `
    <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path d="M3 6h18" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
      <path d="M8 6V4h8v2" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M19 6l-1 14H6L5 6" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>
      <path d="M10 11v6" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
      <path d="M14 11v6" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
    </svg>
  `;

  const readFileAsDataUrl = (file) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ""));
      reader.onerror = () => reject(new Error("No se pudo leer el archivo"));
      reader.readAsDataURL(file);
    });
  };

  const downloadDataUrl = (dataUrl, name) => {
    const a = document.createElement("a");
    a.href = dataUrl;
    a.download = name || "archivo";
    document.body.appendChild(a);
    a.click();
    a.remove();
  };

  const formatDate = (iso) => {
    if (!iso) return "-";
    try {
      const d = new Date(iso);
      if (Number.isNaN(d.getTime())) return "-";
      return d.toLocaleString();
    } catch {
      return "-";
    }
  };

  const listUploads = (kind) => {
    const selectedCourse = String(filterCourseSelect.value || "").trim();
    const selectedPeriod = String(filterPeriodSelect.value || "").trim();
    const rows = [];

    courseOptions.forEach((courseValue) => {
      if (selectedCourse && courseValue !== selectedCourse) return;
      [1, 2, 3, 4].forEach((p) => {
        if (selectedPeriod && String(p) !== selectedPeriod) return;
        const item = resolveUpload(kind, courseValue, p);
        if (!item) return;
        rows.push({ ...item, courseValue, periodValue: p });
      });
    });

    rows.sort((a, b) => String(b.uploadedAt || "").localeCompare(String(a.uploadedAt || "")));
    return rows;
  };

  const renderTables = () => {
    materialsBody.innerHTML = "";
    activitiesBody.innerHTML = "";

    const mats = listUploads("material");
    const acts = listUploads("activity");

    if (!mats.length) {
      const tr = document.createElement("tr");
      tr.innerHTML = `<td colspan="5" style="color:var(--muted);">Sin materiales publicados</td>`;
      materialsBody.appendChild(tr);
    } else {
      mats.forEach((u) => {
        const tr = document.createElement("tr");
        tr.innerHTML = `
          <td>${u.course || u.courseValue || "-"}</td>
          <td>${u.period || u.periodValue || "-"}</td>
          <td>${u.name || "-"}</td>
          <td>${formatDate(u.uploadedAt)}</td>
          <td>
            <div class="toolbar" style="gap:0.5rem;">
              <button class="btn btn-outline btn-icon" type="button" data-action="download">${iconDownload}</button>
              <button class="btn btn-outline btn-icon" type="button" data-action="edit">${iconEdit}</button>
              <button class="btn btn-outline btn-icon" type="button" data-action="delete">${iconTrash}</button>
            </div>
          </td>
        `;

        tr.querySelector("[data-action='download']")?.addEventListener("click", () => {
          if (u.dataUrl) downloadDataUrl(u.dataUrl, u.name);
        });
        tr.querySelector("[data-action='edit']")?.addEventListener("click", () => {
          const current = String(u.name || "").trim();
          const next = prompt("Nuevo nombre", current);
          if (next === null) return;
          const cleaned = String(next).trim();
          if (!cleaned) {
            alert("El nombre no puede estar vacío");
            return;
          }
          const meta = loadMeta("material", u.courseValue || u.course, u.periodValue || u.period) || {};
          saveMeta("material", u.courseValue || u.course, u.periodValue || u.period, { ...meta, deleted: false, name: cleaned });
          renderTables();
        });
        tr.querySelector("[data-action='delete']")?.addEventListener("click", () => {
          if (!confirm("¿Eliminar este material?") ) return;
          localStorage.removeItem(uploadKey("material", u.courseValue || u.course, u.periodValue || u.period));
          const meta = loadMeta("material", u.courseValue || u.course, u.periodValue || u.period) || {};
          saveMeta("material", u.courseValue || u.course, u.periodValue || u.period, { ...meta, deleted: true });
          renderTables();
        });

        materialsBody.appendChild(tr);
      });
    }

    if (!acts.length) {
      const tr = document.createElement("tr");
      tr.innerHTML = `<td colspan="5" style="color:var(--muted);">Sin actividades publicadas</td>`;
      activitiesBody.appendChild(tr);
    } else {
      acts.forEach((u) => {
        const tr = document.createElement("tr");
        tr.innerHTML = `
          <td>${u.course || u.courseValue || "-"}</td>
          <td>${u.period || u.periodValue || "-"}</td>
          <td>${u.name || "-"}</td>
          <td>${formatDate(u.uploadedAt)}</td>
          <td>
            <div class="toolbar" style="gap:0.5rem;">
              <button class="btn btn-outline btn-icon" type="button" data-action="download">${iconDownload}</button>
              <button class="btn btn-outline btn-icon" type="button" data-action="edit">${iconEdit}</button>
              <button class="btn btn-outline btn-icon" type="button" data-action="delete">${iconTrash}</button>
            </div>
          </td>
        `;

        tr.querySelector("[data-action='download']")?.addEventListener("click", () => {
          if (u.dataUrl) downloadDataUrl(u.dataUrl, u.name);
        });
        tr.querySelector("[data-action='edit']")?.addEventListener("click", () => {
          const current = String(u.name || "").trim();
          const next = prompt("Nuevo nombre", current);
          if (next === null) return;
          const cleaned = String(next).trim();
          if (!cleaned) {
            alert("El nombre no puede estar vacío");
            return;
          }
          const meta = loadMeta("activity", u.courseValue || u.course, u.periodValue || u.period) || {};
          saveMeta("activity", u.courseValue || u.course, u.periodValue || u.period, { ...meta, deleted: false, name: cleaned });
          renderTables();
        });
        tr.querySelector("[data-action='delete']")?.addEventListener("click", () => {
          if (!confirm("¿Eliminar esta actividad?") ) return;
          localStorage.removeItem(uploadKey("activity", u.courseValue || u.course, u.periodValue || u.period));
          const meta = loadMeta("activity", u.courseValue || u.course, u.periodValue || u.period) || {};
          saveMeta("activity", u.courseValue || u.course, u.periodValue || u.period, { ...meta, deleted: true });
          renderTables();
        });

        activitiesBody.appendChild(tr);
      });
    }
  };

  if (!uploadSubmitBtn.dataset.bound) {
    uploadSubmitBtn.addEventListener("click", async () => {
      const courseValue = String(uploadCourseSelect.value || "").trim();
      const periodValue = String(uploadPeriodSelect.value || "").trim();

      const materialFile = uploadMaterialInput.files?.[0] || null;
      const activityFile = uploadActivityInput.files?.[0] || null;

      if (!courseValue) {
        alert("Selecciona una materia");
        return;
      }
      if (!periodValue) {
        alert("Selecciona un periodo");
        return;
      }
      if (!materialFile && !activityFile) {
        alert("Selecciona al menos un archivo (Material de Apoyo o Actividad)");
        return;
      }

      try {
        const tasks = [];
        if (materialFile) {
          tasks.push(
            readFileAsDataUrl(materialFile).then((dataUrl) => {
              const payload = {
                name: materialFile.name,
                mime: materialFile.type,
                size: materialFile.size,
                dataUrl,
                course: courseValue,
                period: Number(periodValue),
                uploadedAt: new Date().toISOString(),
              };
              localStorage.setItem(uploadKey("material", courseValue, periodValue), JSON.stringify(payload));
            })
          );
        }
        if (activityFile) {
          tasks.push(
            readFileAsDataUrl(activityFile).then((dataUrl) => {
              const payload = {
                name: activityFile.name,
                mime: activityFile.type,
                size: activityFile.size,
                dataUrl,
                course: courseValue,
                period: Number(periodValue),
                uploadedAt: new Date().toISOString(),
              };
              localStorage.setItem(uploadKey("activity", courseValue, periodValue), JSON.stringify(payload));
            })
          );
        }

        await Promise.all(tasks);

        uploadMaterialInput.value = "";
        uploadActivityInput.value = "";
        alert("Archivos publicados.");
        renderTables();
      } catch {
        alert("No se pudieron publicar los archivos.");
      }
    });
    uploadSubmitBtn.dataset.bound = "1";
  }

  if (!filterCourseSelect.dataset.bound) {
    filterCourseSelect.addEventListener("change", renderTables);
    filterCourseSelect.dataset.bound = "1";
  }
  if (!filterPeriodSelect.dataset.bound) {
    filterPeriodSelect.addEventListener("change", renderTables);
    filterPeriodSelect.dataset.bound = "1";
  }

  renderTables();
}

function renderTeacherAttendance() {
  const teacher = mockData.teacher || {};
  const courses = Array.isArray(teacher.courses) ? teacher.courses : [];
  const students = Array.isArray(teacher.students) ? teacher.students : [];

  const courseList = document.getElementById("attendance-course-list");
  const detailCard = document.getElementById("attendance-detail");
  const emptyState = document.getElementById("attendance-empty");
  const breadcrumbEl = document.getElementById("attendance-course-breadcrumb");
  const titleEl = document.getElementById("attendance-course-title");
  const metaEl = document.getElementById("attendance-course-meta");
  const dateInput = document.getElementById("attendance-date");
  const tableBody = document.getElementById("attendance-table-body");
  const summaryPresent = document.getElementById("attendance-summary-present");
  const summaryLate = document.getElementById("attendance-summary-late");
  const summaryAbsent = document.getElementById("attendance-summary-absent");
  const saveBtn = document.getElementById("attendance-save");

  if (
    !courseList ||
    !detailCard ||
    !emptyState ||
    !breadcrumbEl ||
    !titleEl ||
    !metaEl ||
    !dateInput ||
    !tableBody ||
    !summaryPresent ||
    !summaryLate ||
    !summaryAbsent ||
    !saveBtn
  ) {
    return;
  }

  const today = new Date().toISOString().split("T")[0];
  const state = {
    course: null,
    courseKey: "",
    date: today,
    statuses: {},
  };

  const formatCourseKey = (course) => `${course.subject} · ${course.grade}`;
  const getRoster = (course) =>
    students.filter(
      (student) => student.subject === course.subject && student.grade === course.grade
    );

  const updateSummary = () => {
    const values = Object.values(state.statuses || {});
    const present = values.filter((value) => value === "present").length;
    const late = values.filter((value) => value === "late").length;
    const absent = values.filter((value) => value === "absent").length;
    summaryPresent.textContent = present;
    summaryLate.textContent = late;
    summaryAbsent.textContent = absent;
  };

  const renderTable = () => {
    if (!state.course) {
      tableBody.innerHTML = "";
      updateSummary();
      return;
    }

    const roster = getRoster(state.course);
    if (!roster.length) {
      tableBody.innerHTML =
        '<tr><td colspan="4" style="text-align:center; color:var(--muted);">No hay estudiantes para este curso.</td></tr>';
      state.statuses = {};
      updateSummary();
      return;
    }

    const saved = getTeacherAttendanceRecord(state.courseKey, state.date);
    state.statuses = { ...saved };

    tableBody.innerHTML = "";
    roster.forEach((student) => {
      const status = state.statuses[student.id] || "present";
      state.statuses[student.id] = status;
      const row = document.createElement("tr");
      row.innerHTML = `
        <td>${student.name}</td>
        <td style="text-align:center;">
          <input type="radio" name="attendance-${student.id}" value="present" data-attendance data-student="${student.id}" ${
            status === "present" ? "checked" : ""
          }>
        </td>
        <td style="text-align:center;">
          <input type="radio" name="attendance-${student.id}" value="late" data-attendance data-student="${student.id}" ${
            status === "late" ? "checked" : ""
          }>
        </td>
        <td style="text-align:center;">
          <input type="radio" name="attendance-${student.id}" value="absent" data-attendance data-student="${student.id}" ${
            status === "absent" ? "checked" : ""
          }>
        </td>
      `;
      tableBody.appendChild(row);
    });

    updateSummary();
  };

  const renderHeader = () => {
    if (!state.course) return;
    breadcrumbEl.textContent = `Curso · ${state.course.grade}`;
    titleEl.textContent = state.course.subject;
    metaEl.textContent = `${state.course.students || "-"} estudiantes asignados`;
    dateInput.value = state.date;
  };

  const selectCourse = (course) => {
    state.course = course;
    state.courseKey = formatCourseKey(course);
    if (!state.date) state.date = today;
    detailCard.style.display = "flex";
    emptyState.style.display = "none";
    renderHeader();
    renderCourseButtons();
    renderTable();
  };

  const renderCourseButtons = () => {
    courseList.innerHTML = "";
    if (!courses.length) {
      courseList.innerHTML =
        '<p style="color:var(--muted); margin:0;">No tienes cursos registrados.</p>';
      detailCard.style.display = "none";
      emptyState.style.display = "block";
      return;
    }

    courses.forEach((course) => {
      const key = formatCourseKey(course);
      const button = document.createElement("button");
      button.type = "button";
      button.className = "btn btn-outline";
      button.style.justifyContent = "flex-start";
      button.style.background = state.courseKey === key ? "var(--primary)" : "#fff";
      button.style.color = state.courseKey === key ? "#fff" : "var(--text)";
      button.innerHTML = `
        <div>
          <strong style="display:block;">${course.subject}</strong>
          <span style="font-size:0.9rem; color:${
            state.courseKey === key ? "rgba(255,255,255,0.8)" : "var(--muted)"
          };">${course.grade} · ${course.students} estudiantes</span>
        </div>
      `;
      button.addEventListener("click", () => selectCourse(course));
      courseList.appendChild(button);
    });
  };

  renderCourseButtons();
  if (courses.length) {
    selectCourse(courses[0]);
  } else {
    detailCard.style.display = "none";
    emptyState.style.display = "block";
  }

  dateInput.addEventListener("change", () => {
    state.date = dateInput.value || today;
    renderHeader();
    renderTable();
  });

  tableBody.addEventListener("change", (event) => {
    const target = event.target;
    if (!target.matches("input[data-attendance]")) return;
    const studentId = target.dataset.student;
    state.statuses[studentId] = target.value;
    updateSummary();
  });

  const successModal = document.getElementById("attendance-success-modal");
  const successMessage = document.getElementById("attendance-success-message");
  const closeSuccessModal = () => {
    if (!successModal) return;
    successModal.classList.remove("active");
    successModal.setAttribute("aria-hidden", "true");
  };

  document.querySelectorAll("[data-close-modal='attendance-success-modal']").forEach((btn) => {
    btn.addEventListener("click", closeSuccessModal);
  });

  saveBtn.addEventListener("click", () => {
    if (!state.courseKey) {
      alert("Selecciona un curso para registrar asistencia.");
      return;
    }
    saveTeacherAttendanceRecord(state.courseKey, state.date, state.statuses);
    if (successMessage) {
      successMessage.textContent = `La asistencia de ${state.course?.subject || "la materia"} · ${
        state.date
      } quedó almacenada.`;
    }
    if (successModal) {
      successModal.classList.add("active");
      successModal.setAttribute("aria-hidden", "false");
    }
  });
}

function renderRectorDashboard() {
  renderTable("rector-students", mockData.rector.students, (item) => `
    <td>${item.name}</td>
    <td>${item.grade}</td>
    <td>${item.document}</td>
    <td>${item.status}</td>
    <td>${item.finance}</td>
    <td>
      <div class="toolbar">
        <button class="btn btn-outline">WhatsApp Padres</button>
        <button class="btn btn-outline">Enviar Correo</button>
      </div>
    </td>
  `);

  renderTable("rector-teachers", mockData.rector.teachers, (item) => `
    <td>${item.name}</td>
    <td>${item.area}</td>
    <td>${item.load}</td>
    <td><button class="btn btn-outline">Ver CV</button></td>
  `);

  renderTable("rector-aspirants", mockData.aspirants, (item) => `
    <td>${item.name}</td>
    <td>${item.position}</td>
    <td>${item.date}</td>
    <td><button class="btn btn-outline">Descargar CV</button></td>
  `);

  renderTable("rector-users", mockData.rector.users, (item) => `
    <td>${item.name}</td>
    <td>${item.role}</td>
    <td><label class="switch">
      <input type="checkbox" ${item.blocked ? "" : "checked"}>
      <span class="slider"></span>
    </label></td>
    <td><button class="btn btn-outline">Restablecer</button></td>
  `);

  const schedule = document.getElementById("rector-schedule");
  mockData.rector.schedule.forEach((slot) => {
    const row = document.createElement("tr");
    row.innerHTML = `
      <td>${slot.slot}</td>
      <td contenteditable="true">${slot.subject}</td>
      <td contenteditable="true">${slot.teacher}</td>
    `;
    schedule.appendChild(row);
  });
}

function renderTable(id, data, rowTemplate) {
  const tbody = document.getElementById(id);
  data.forEach((item) => {
    const row = document.createElement("tr");
    row.innerHTML = rowTemplate(item);
    tbody.appendChild(row);
  });
}

function renderPsychologistDashboard() {
  const { students, history } = mockData.psychologist;
  const historyList = document.getElementById("psych-history");
  const searchInput = document.getElementById("psych-search");
  const gradeSelect = document.getElementById("psych-grade");
  const clearBtn = document.getElementById("psych-clear");
  const tableBody = document.getElementById("psych-students");
  const modal = document.getElementById("psych-plan-modal");
  const modalTitle = document.getElementById("psych-plan-title");
  const modalContent = document.getElementById("psych-plan-content");
  const noteForm = document.getElementById("psych-notes");
  const noteStudent = document.getElementById("note-student");
  const noteType = document.getElementById("note-type");
  const noteDetail = document.getElementById("note-detail");
  const noteNext = document.getElementById("note-next");

  const grades = [...new Set(students.map((student) => student.grade))];
  grades.forEach((grade) => {
    const option = document.createElement("option");
    option.value = grade;
    option.textContent = grade;
    gradeSelect.appendChild(option);
  });

  const renderRows = () => {
    tableBody.innerHTML = "";
    const query = searchInput.value.toLowerCase();
    const grade = gradeSelect.value;
    students
      .filter((student) => {
        const matchesQuery =
          student.name.toLowerCase().includes(query) || student.document.includes(query);
        const matchesGrade = grade ? student.grade === grade : true;
        return matchesQuery && matchesGrade;
      })
      .forEach((student) => {
        const row = document.createElement("tr");
        row.innerHTML = `
          <td>${student.name}</td>
          <td>${student.document}</td>
          <td>${student.grade}</td>
          <td>${student.lastSession}</td>
          <td>${student.status}</td>
          <td>${student.plan}</td>
          <td><button class="btn btn-outline psych-plan-btn" data-student="${student.name}" data-plan="${student.plan}">Ver plan</button></td>
        `;
        tableBody.appendChild(row);
      });

    document.querySelectorAll(".psych-plan-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        modalTitle.textContent = `Plan de ${btn.dataset.student}`;
        modalContent.textContent = btn.dataset.plan;
        modal.classList.add("active");
      });
    });
  };

  ["input", "change"].forEach((evt) => {
    searchInput.addEventListener(evt, renderRows);
    gradeSelect.addEventListener(evt, renderRows);
  });

  clearBtn.addEventListener("click", () => {
    searchInput.value = "";
    gradeSelect.value = "";
    renderRows();
  });

  renderRows();

  history.forEach((item) => {
    const li = document.createElement("li");
    li.className = "message";
    li.innerHTML = `<strong>${item.student}</strong> · ${item.date}<p>${item.summary}</p>`;
    historyList.appendChild(li);
  });

  noteForm.addEventListener("submit", (e) => {
    e.preventDefault();
    alert(
      `Nota registrada para ${noteStudent.value} (${noteType.value}). Próximo encuentro: ${
        noteNext.value || "Por definir"
      }.`
    );
    noteForm.reset();
  });

  modal?.addEventListener("click", (e) => {
    if (e.target.dataset.closeModal === "psych-plan-modal" || e.target === modal) {
      modal.classList.remove("active");
    }
  });
}

function renderBillingDashboard() {
  const conceptForm = document.getElementById("concept-form");
  const conceptValue = document.getElementById("concept-value");
  const conceptDue = document.getElementById("concept-due");
  const conceptType = document.getElementById("concept-type");
  const accountsTable = document.getElementById("billing-accounts");
  const toggleDebtors = document.getElementById("toggle-debtors");
  const filterName = document.getElementById("billing-filter-name");
  const filterDocument = document.getElementById("billing-filter-document");
  const filterGrade = document.getElementById("billing-filter-grade");
  const filterStatus = document.getElementById("billing-filter-status");
  const studentSearch = document.getElementById("concept-student-search");
  const studentOptionsList = document.getElementById("concept-student-options");
  const balanceEl = document.getElementById("billing-balance");
  const successModal = document.getElementById("concept-success-modal");
  const successMessage = document.getElementById("concept-success-message");
  const successClose = document.getElementById("concept-success-close");
  const pagePrev = document.getElementById("billing-page-prev");
  const pageNext = document.getElementById("billing-page-next");
  const pageInfo = document.getElementById("billing-page-info");
  const PAGE_SIZE = 5;
  const accounts = [...mockData.billing.accounts];
  let currentPage = 1;

  const uniqueStudents = (() => {
    const map = new Map();
    accounts.forEach((acc) => {
      map.set(`${acc.student}|||${acc.document}`, acc);
    });
    return [...map.values()];
  })();

  if (studentOptionsList) {
    studentOptionsList.innerHTML = "";
    uniqueStudents.forEach((record) => {
      const option = document.createElement("option");
      option.value = `${record.student} · ${record.document}`;
      studentOptionsList.appendChild(option);
    });
  }

  const formatCOP = (value = 0) =>
    Number(value || 0).toLocaleString("es-CO", { style: "currency", currency: "COP" });

  const computePendingForRecord = (record) =>
    record && record.status === "Mora" ? Number(record.amount || 0) : 0;

  const updateBalance = (input) => {
    if (!balanceEl) return;
    const amount = typeof input === "number" ? input : computePendingForRecord(input);
    balanceEl.textContent = formatCOP(amount);
  };

  updateBalance(0);

  const handleStudentSelection = (record) => {
    if (!record) {
      updateBalance(0);
      return;
    }
    updateBalance(record);
  };

  studentSearch?.addEventListener("input", (e) => {
    const query = e.target.value || "";
    if (!query.trim()) {
      updateBalance(0);
      return;
    }
    const record = uniqueStudents.find((item) =>
      `${item.student} ${item.document}`.toLowerCase().includes(query.toLowerCase())
    );
    handleStudentSelection(record);
  });

  studentSearch?.addEventListener("change", (e) => {
    const query = (e.target.value || "").toLowerCase();
    const exact = uniqueStudents.find(
      (item) => `${item.student} · ${item.document}`.toLowerCase() === query
    );
    handleStudentSelection(exact);
  });

  conceptForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const selectedStudentInput = (studentSearch?.value || "").trim();
    const selectedStudent =
      uniqueStudents.find(
        (item) => `${item.student} · ${item.document}`.toLowerCase() === selectedStudentInput.toLowerCase()
      )?.student || selectedStudentInput || "General";
    const studentAccount = accounts.find((acc) => acc.student === selectedStudent);
    const value = Number(conceptValue.value || 0);
    const due = conceptDue.value || "Fecha sin definir";
    const type = conceptType.value || "General";

    if (successMessage) {
      successMessage.innerHTML = `
        <strong>${selectedStudent}</strong><br/>
        Valor: ${formatCOP(value)} · Tipo: ${type}<br/>
        Vence: ${due || "Fecha sin definir"} · Estado cuenta: ${studentAccount?.status || "Al día"}
      `;
    }
    if (successModal) {
      successModal.style.display = "flex";
      successModal.setAttribute("aria-hidden", "false");
    }

    conceptForm.reset();
    if (studentSearch) studentSearch.value = "";
    updateBalance(0);
  });

  if (filterGrade) {
    const gradeOptions = [...new Set(accounts.map((acc) => acc.grade))];
    gradeOptions.forEach((grade) => {
      const option = document.createElement("option");
      option.value = grade;
      option.textContent = grade;
      filterGrade.appendChild(option);
    });
  }

  if (filterStatus) {
    const statusOptions = [...new Set(accounts.map((acc) => acc.status))];
    statusOptions.forEach((status) => {
      const option = document.createElement("option");
      option.value = status;
      option.textContent = status;
      filterStatus.appendChild(option);
    });
  }

  const updatePaginationDisplay = (current, total) => {
    if (pageInfo) {
      const safeCurrent = total ? current : 0;
      pageInfo.textContent = `${safeCurrent} / ${total || 0}`;
    }
    if (pagePrev) pagePrev.disabled = !total || current <= 1;
    if (pageNext) pageNext.disabled = !total || current >= total;
  };

  const getFilteredAccounts = () =>
    accounts.filter((account) => {
      const matchesName = filterName?.value
        ? account.student.toLowerCase().includes(filterName.value.toLowerCase())
        : true;
      const matchesDocument = filterDocument?.value
        ? account.document.includes(filterDocument.value)
        : true;
      const matchesGrade = filterGrade?.value ? account.grade === filterGrade.value : true;
      const matchesStatus = filterStatus?.value ? account.status === filterStatus.value : true;
      const matchesDebtor = toggleDebtors?.checked ? account.status === "Mora" : true;
      return matchesName && matchesDocument && matchesGrade && matchesStatus && matchesDebtor;
    });

  const renderAccounts = () => {
    if (!accountsTable) return;
    accountsTable.innerHTML = "";
    const filtered = getFilteredAccounts();
    const totalPages = filtered.length ? Math.ceil(filtered.length / PAGE_SIZE) : 0;

    if (!totalPages) {
      const row = document.createElement("tr");
      const cell = document.createElement("td");
      cell.colSpan = 6;
      cell.style.textAlign = "center";
      cell.style.color = "var(--muted)";
      cell.textContent = "Sin registros que coincidan con los filtros.";
      row.appendChild(cell);
      accountsTable.appendChild(row);
      updatePaginationDisplay(0, 0);
      return;
    }

    if (currentPage < 1) currentPage = 1;
    if (currentPage > totalPages) currentPage = totalPages;

    const start = (currentPage - 1) * PAGE_SIZE;
    const pageItems = filtered.slice(start, start + PAGE_SIZE);

    pageItems.forEach((item) => {
      const actionContent =
        item.status === "Mora"
          ? `<div style="display:flex; gap:0.35rem; align-items:center;">
              <div style="display:flex; gap:0.35rem;">
                <button
                  class="reminder-btn action-whatsapp"
                  type="button"
                  data-student="${item.student}"
                  title="Enviar recordatorio por WhatsApp"
                  aria-label="Enviar recordatorio por WhatsApp"
                  style="width:36px; height:36px; border-radius:50%; border:none; background:#25D366; display:flex; align-items:center; justify-content:center; color:#fff;"
                >
                  <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true">
                    <path d="M12.04 2C6.56 2 2.08 6.35 2.08 11.72c0 1.94.58 3.74 1.59 5.26l-1.04 3.82 3.96-1.02c1.47.91 3.2 1.44 5.07 1.44 5.48 0 9.96-4.35 9.96-9.72C21.62 6.35 17.12 2 12.04 2Zm4.8 13.67c-.2.56-1.17 1.08-1.6 1.13-.41.06-.92.08-1.48-.09-.34-.11-.77-.25-1.32-.49-2.32-1-3.83-3.27-3.95-3.42-.11-.15-.94-1.24-.94-2.37 0-1.13.6-1.69.81-1.92.2-.23.44-.28.59-.28h.42c.13 0 .31-.05.49.38.19.43.64 1.52.69 1.63.05.11.08.23.02.38-.06.15-.09.23-.18.36-.09.13-.19.29-.27.39-.09.11-.19.23-.08.43.11.2.5.82 1.07 1.34.74.66 1.36.87 1.57.97.2.09.31.08.43-.05.11-.13.49-.57.61-.76.13-.18.26-.15.43-.09.17.06 1.09.51 1.28.6.19.09.31.14.35.22.05.07.05.56-.15 1.12Z"/>
                  </svg>
                </button>
                <button
                  class="reminder-btn action-email"
                  type="button"
                  data-student="${item.student}"
                  title="Enviar recordatorio por correo"
                  aria-label="Enviar recordatorio por correo"
                  style="width:36px; height:36px; border-radius:50%; border:none; background:#1D4ED8; display:flex; align-items:center; justify-content:center; color:#fff;"
                >
                  <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true">
                    <path d="M20 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2Zm0 2v.01L12 12 4 6.01V6h16ZM4 18V8l8 6 8-6v10H4Z"/>
                  </svg>
                </button>
              </div>
              <button
                class="reminder-btn action-settle"
                type="button"
                data-document="${item.document}"
                title="Marcar como al día"
                aria-label="Marcar como al día"
                style="width:36px; height:36px; border-radius:50%; border:none; background:#10B981; display:flex; align-items:center; justify-content:center; color:#fff;"
              >
                <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true">
                  <path d="M9.55 17.54 4.8 12.8l1.41-1.41 3.34 3.34 7.2-7.2 1.41 1.41-8.61 8.6Zm2.45 4.46C6.48 22 2 17.52 2 12S6.48 2 12 2s10 4.48 10 10-4.48 10-10 10Zm0-2c4.42 0 8-3.58 8-8s-3.58-8-8-8-8 3.58-8 8 3.58 8 8 8Z"/>
                </svg>
              </button>
            </div>`
          : `<button
              class="reminder-btn action-settle"
              type="button"
              data-document="${item.document}"
              title="Editar estado"
              aria-label="Editar estado"
              style="width:36px; height:36px; border-radius:50%; border:none; background:#6B7280; display:flex; align-items:center; justify-content:center; color:#fff;"
            >
              <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true">
                <path d="m5 21 4.2-1.05L5.04 15.8 4 20c-.11.54.35 1 1 1Zm14.71-11.29-4.42-4.42L5.59 15 10 19.41 19.71 9.71a.996.996 0 0 0 0-1.41ZM14.08 4.08l1.42-1.42c.39-.39 1.02-.39 1.41 0l3.43 3.43c.39.39.39 1.02 0 1.41L18.92 8.92l-4.84-4.84Z"/>
              </svg>
            </button>`;

      const row = document.createElement("tr");
      row.innerHTML = `
        <td>${item.student}</td>
        <td>${item.document}</td>
        <td>${item.grade}</td>
        <td>${item.type || "General"}</td>
        <td><span class="status-badge ${item.status === "Mora" ? "status-red" : "status-green"}">${item.status}</span></td>
        <td>${item.amount.toLocaleString("es-CO", { style: "currency", currency: "COP" })}</td>
        <td>${actionContent}</td>
      `;
      accountsTable.appendChild(row);
    });

    accountsTable.querySelectorAll(".action-whatsapp").forEach((btn) => {
      btn.addEventListener("click", () => {
        const student = btn.dataset.student;
        alert(`WhatsApp enviado a ${student} con recordatorio de pago.`);
      });
    });

    accountsTable.querySelectorAll(".action-email").forEach((btn) => {
      btn.addEventListener("click", () => {
        const student = btn.dataset.student;
        alert(`Correo enviado a ${student} con recordatorio de pago.`);
      });
    });

    accountsTable.querySelectorAll(".action-settle").forEach((btn) => {
      btn.addEventListener("click", () => {
        const documentId = btn.dataset.document;
        const account = accounts.find((acc) => acc.document === documentId);
        if (!account) return;
        const newStatus = account.status === "Mora" ? "Al día" : "Mora";
        if (
          newStatus === "Al día" &&
          !confirm(`¿Confirmas que ${account.student} ya está al día en cartera?`)
        ) {
          return;
        }
        if (
          newStatus === "Mora" &&
          !confirm(`¿Deseas marcar a ${account.student} como pendiente nuevamente?`)
        ) {
          return;
        }
        account.status = newStatus;
        if (newStatus === "Al día") {
          account.amount = 0;
          account.type = account.type || "Pensión";
        }
        renderAccounts();
      });
    });

    updatePaginationDisplay(currentPage, totalPages);
  };

  [filterName, filterDocument].forEach((input) =>
    input?.addEventListener("input", () => {
      currentPage = 1;
      renderAccounts();
    })
  );
  [filterGrade, filterStatus].forEach((select) =>
    select?.addEventListener("change", () => {
      currentPage = 1;
      renderAccounts();
    })
  );
  toggleDebtors?.addEventListener("change", () => {
    currentPage = 1;
    renderAccounts();
  });

  pagePrev?.addEventListener("click", () => {
    if (currentPage <= 1) return;
    currentPage -= 1;
    renderAccounts();
  });

  pageNext?.addEventListener("click", () => {
    const filtered = getFilteredAccounts();
    const totalPages = filtered.length ? Math.ceil(filtered.length / PAGE_SIZE) : 0;
    if (!totalPages || currentPage >= totalPages) return;
    currentPage += 1;
    renderAccounts();
  });

  renderAccounts();

  const resetBtn = document.getElementById("concept-reset");
  resetBtn?.addEventListener("click", () => {
    conceptForm.reset();
    if (studentSearch) studentSearch.value = "";
    filterName.value = "";
    filterDocument.value = "";
    filterGrade.value = "";
    filterStatus.value = "";
    updateBalance(0);
  });

  const closeSuccessModal = () => {
    if (!successModal) return;
    successModal.style.display = "none";
    successModal.setAttribute("aria-hidden", "true");
  };

  successClose?.addEventListener("click", closeSuccessModal);
  successModal?.addEventListener("click", (e) => {
    if (e.target === successModal) closeSuccessModal();
  });
}
