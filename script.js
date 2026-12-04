document.addEventListener("DOMContentLoaded", () => {
  initNavigation();
  initScrollSpy();
  initSkillFilter();
  initResearchPapers();
  initSubjectFilter();
  initDetailsModal();
  initContactForm();
  initUtilities();
});

function initNavigation() {
  const navToggle = document.getElementById("navToggle");
  const primaryNav = document.getElementById("primaryNav");
  if (!navToggle || !primaryNav) return;

  const closeMenu = () => {
    primaryNav.classList.remove("open");
    navToggle.setAttribute("aria-expanded", "false");
  };

  navToggle.addEventListener("click", () => {
    const isOpen = primaryNav.classList.toggle("open");
    navToggle.setAttribute("aria-expanded", String(isOpen));
  });

  primaryNav.querySelectorAll(".nav-link").forEach((link) => {
    link.addEventListener("click", closeMenu);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeMenu();
  });
}

function initScrollSpy() {
  const sections = document.querySelectorAll("main section[id]");
  const navLinks = document.querySelectorAll(".primary-nav .nav-link");
  if (!sections.length || !navLinks.length || !("IntersectionObserver" in window)) return;

  const setActiveLink = (sectionId) => {
    navLinks.forEach((link) => {
      const isMatch = link.getAttribute("href") === `#${sectionId}`;
      link.classList.toggle("active", isMatch);
      if (isMatch) {
        link.setAttribute("aria-current", "page");
      } else {
        link.removeAttribute("aria-current");
      }
    });
  };

  const observer = new IntersectionObserver(
    (entries) => {
      const visible = entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];

      if (visible) {
        setActiveLink(visible.target.id);
      }
    },
    {
      rootMargin: "-25% 0px -55% 0px",
      threshold: [0.1, 0.3, 0.6],
    }
  );

  sections.forEach((section) => observer.observe(section));
}

function initCategoryFilter(buttonSelector, itemSelector, btnAttr, itemAttr) {
  const buttons = document.querySelectorAll(buttonSelector);
  const items = document.querySelectorAll(itemSelector);
  if (!buttons.length || !items.length) return;

  buttons.forEach((button) => {
    button.addEventListener("click", () => {
      const selected = button.getAttribute(btnAttr);

      buttons.forEach((btn) => btn.classList.remove("active"));
      button.classList.add("active");

      items.forEach((item) => {
        const value = item.getAttribute(itemAttr);
        item.hidden = selected !== "all" && value !== selected;
      });
    });
  });
}

function initSkillFilter() {
  initCategoryFilter(
    "[data-skill-filter]",
    "#skillsGrid .skill-card",
    "data-skill-filter",
    "data-skill-category"
  );
}

function initSubjectFilter() {
  initCategoryFilter(
    "[data-subject-filter]",
    "#subjectsGrid .subject-card",
    "data-subject-filter",
    "data-subject-level"
  );
}

function initResearchPapers() {
  const searchInput = document.getElementById("paperSearch");
  const filterButtons = document.querySelectorAll("[data-paper-filter]");
  const paperCards = document.querySelectorAll("#papersList .paper-card");
  const emptyState = document.getElementById("papersEmptyState");
  if (!paperCards.length) return;

  let activeType = "all";

  const applyPaperFilters = () => {
    const query = (searchInput ? searchInput.value : "").trim().toLowerCase();
    let visibleCount = 0;

    paperCards.forEach((card) => {
      const type = card.getAttribute("data-paper-type");
      const text = card.textContent.toLowerCase();
      const matchesType = activeType === "all" || type === activeType;
      const matchesQuery = !query || text.includes(query);
      const isVisible = matchesType && matchesQuery;

      card.hidden = !isVisible;
      if (isVisible) visibleCount += 1;
    });

    if (emptyState) {
      emptyState.hidden = visibleCount > 0;
    }
  };

  filterButtons.forEach((button) => {
    button.addEventListener("click", () => {
      activeType = button.getAttribute("data-paper-filter") || "all";
      filterButtons.forEach((btn) => btn.classList.remove("active"));
      button.classList.add("active");
      applyPaperFilters();
    });
  });

  if (searchInput) {
    searchInput.addEventListener("input", applyPaperFilters);
  }

  paperCards.forEach((card) => {
    const abstractBtn = card.querySelector(".toggle-abstract-btn");
    const abstractEl = card.querySelector(".paper-abstract");
    if (abstractBtn && abstractEl) {
      abstractBtn.addEventListener("click", () => {
        const willShow = abstractEl.hidden;
        abstractEl.hidden = !willShow;
        abstractBtn.textContent = willShow ? "Hide Abstract" : "Show Abstract";
      });
    }

    const copyBtn = card.querySelector(".copy-citation-btn");
    if (copyBtn) {
      copyBtn.addEventListener("click", () => {
        const citation = copyBtn.getAttribute("data-citation") || "";
        copyTextToClipboard(citation);
      });
    }
  });
}

function initDetailsModal() {
  const modal = document.getElementById("detailsModal");
  const modalTitle = document.getElementById("modalTitle");
  const modalBody = document.getElementById("modalBody");
  const closeBtn = document.getElementById("modalCloseBtn");
  const okBtn = document.getElementById("modalOkBtn");
  if (!modal || !modalTitle || !modalBody) return;

  let lastTrigger = null;

  const openModal = (title, body, trigger) => {
    lastTrigger = trigger;
    modalTitle.textContent = title;
    modalBody.textContent = body;
    modal.hidden = false;
    modal.setAttribute("aria-hidden", "false");
    if (closeBtn) closeBtn.focus();
  };

  const closeModal = () => {
    modal.hidden = true;
    modal.setAttribute("aria-hidden", "true");
    if (lastTrigger && typeof lastTrigger.focus === "function") {
      lastTrigger.focus();
    }
  };

  document.querySelectorAll("[data-modal-title]").forEach((btn) => {
    btn.addEventListener("click", () => {
      openModal(
        btn.getAttribute("data-modal-title") || "Details",
        btn.getAttribute("data-modal-body") || "",
        btn
      );
    });
  });

  if (closeBtn) closeBtn.addEventListener("click", closeModal);
  if (okBtn) okBtn.addEventListener("click", closeModal);

  modal.addEventListener("click", (event) => {
    if (event.target === modal) closeModal();
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !modal.hidden) closeModal();
  });
}

function initContactForm() {
  const form = document.getElementById("contactForm");
  const statusEl = document.getElementById("formStatus");
  if (!form) return;

  const fields = [
    { id: "senderName", errorId: "senderNameError", label: "Full Name" },
    { id: "senderEmail", errorId: "senderEmailError", label: "Email Address", isEmail: true },
    { id: "messageSubject", errorId: "messageSubjectError", label: "Subject" },
    { id: "messageBody", errorId: "messageBodyError", label: "Message" },
  ];

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    let isValid = true;
    if (statusEl) statusEl.textContent = "";

    fields.forEach(({ id, errorId, label, isEmail }) => {
      const input = document.getElementById(id);
      const errorEl = document.getElementById(errorId);
      if (!input || !errorEl) return;

      const value = input.value.trim();
      let errorMsg = "";

      if (!value) {
        errorMsg = `${label} is required.`;
      } else if (isEmail && !emailRegex.test(value)) {
        errorMsg = "Please enter a valid email address.";
      }

      errorEl.textContent = errorMsg;
      if (errorMsg) isValid = false;
    });

    if (!isValid) return;

    const senderName = document.getElementById("senderName").value.trim();
    if (statusEl) {
      statusEl.textContent = `Thank you, ${senderName}! Your message has been prepared (demo mode).`;
    }
    showToast("Message validated! Connect a backend or mailto handler to send live emails.");
    form.reset();
  });
}

function initUtilities() {
  const yearEl = document.getElementById("currentYear");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  const printBtn = document.getElementById("printProfileBtn");
  if (printBtn) {
    printBtn.addEventListener("click", () => window.print());
  }
}

let toastTimer = null;

function showToast(message) {
  const toast = document.getElementById("toast");
  if (!toast) return;

  toast.textContent = message;
  toast.hidden = false;

  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.hidden = true;
  }, 3000);
}

function copyTextToClipboard(text) {
  if (navigator.clipboard && window.isSecureContext) {
    navigator.clipboard
      .writeText(text)
      .then(() => showToast("Citation copied to clipboard."))
      .catch(() => fallbackCopy(text));
    return;
  }
  fallbackCopy(text);
}

function fallbackCopy(text) {
  const textarea = document.createElement("textarea");
  textarea.value = text;
  textarea.setAttribute("readonly", "");
  textarea.style.position = "fixed";
  textarea.style.opacity = "0";
  document.body.appendChild(textarea);
  textarea.select();
  try {
    document.execCommand("copy");
    showToast("Citation copied to clipboard.");
  } catch {
    showToast("Unable to copy automatically. Please copy manually.");
  }
  document.body.removeChild(textarea);
}
