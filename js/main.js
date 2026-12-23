/* ========================================
   DevRoadmaps — Main JavaScript
   ======================================== */

function escapeHTML(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function safeUrl(value) {
  try {
    const url = new URL(String(value ?? "").trim());
    return url.protocol === "https:" || url.protocol === "http:" ? url.href : "";
  } catch {
    return "";
  }
}

function isUnsafeKey(key) {
  return key === "__proto__" || key === "constructor" || key === "prototype";
}

function safeParseJSON(value, fallback = {}) {
  try {
    return JSON.parse(value, (key, item) => isUnsafeKey(key) ? undefined : item);
  } catch {
    return fallback;
  }
}

function readStoredJSON(key, fallback = {}) {
  try {
    const value = localStorage.getItem(key);
    return value ? safeParseJSON(value, fallback) : fallback;
  } catch {
    return fallback;
  }
}

function isValidRoadmapSlug(slug) {
  if (typeof slug !== "string" || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) return false;
  return typeof ROADMAPS === "undefined" || ROADMAPS.some((roadmap) => roadmap.slug === slug);
}

function clampInt(value, min, max) {
  const parsed = Number.parseInt(value, 10);
  return Math.min(max, Math.max(min, Number.isFinite(parsed) ? parsed : min));
}

const ROADMAPS = [
  { id: "frontend", slug: "frontend", icon: "🎨", title: "Frontend Developer" },
  { id: "backend", slug: "backend", icon: "⚙️", title: "Backend Developer" },
  {
    id: "fullstack",
    slug: "fullstack",
    icon: "🌐",
    title: "Full Stack Developer",
  },
  { id: "ml-ai", slug: "ml-ai", icon: "🧠", title: "ML / AI Engineer" },
  {
    id: "devops",
    slug: "devops",
    icon: "☁️",
    title: "DevOps / Cloud Engineer",
  },
  { id: "mobile", slug: "mobile", icon: "📱", title: "Mobile Developer" },
  {
    id: "cybersecurity",
    slug: "cybersecurity",
    icon: "🔒",
    title: "Cybersecurity",
  },
  {
    id: "data-engineer",
    slug: "data-engineer",
    icon: "🗃️",
    title: "Data Engineer",
  },
  {
    id: "blockchain",
    slug: "blockchain",
    icon: "⛓️",
    title: "Blockchain / Web3",
  },
  { id: "game-dev", slug: "game-dev", icon: "🎮", title: "Game Developer" },
  {
    id: "embedded-iot",
    slug: "embedded-iot",
    icon: "🔌",
    title: "Embedded / IoT",
  },
  {
    id: "product-manager",
    slug: "product-manager",
    icon: "📋",
    title: "Product Manager",
  },
  {
    id: "devsecops",
    slug: "devsecops",
    icon: "🛡️",
    title: "DevSecOps Engineer",
  },
  {
    id: "qa-engineer",
    slug: "qa-engineer",
    icon: "🧪",
    title: "QA / Test Engineer",
  },
  {
    id: "technical-writer",
    slug: "technical-writer",
    icon: "✍️",
    title: "Technical Writer",
  },
  {
    id: "low-code-no-code",
    slug: "low-code-no-code",
    icon: "⚡",
    title: "Low-Code / No-Code",
  },
  {
    id: "cloud-architect",
    slug: "cloud-architect",
    icon: "🏗️",
    title: "Cloud Architect",
  },
  {
    id: "platform-engineer",
    slug: "platform-engineer",
    icon: "🔧",
    title: "Platform Engineer",
  },
  {
    id: "sre",
    slug: "sre",
    icon: "🛡️",
    title: "Site Reliability Engineer",
  },
  {
    id: "ar-vr",
    slug: "ar-vr",
    icon: "🥽",
    title: "AR / VR Developer",
  },
];

// === Particle System ===
function initParticles() {
  const canvas = document.getElementById("particles");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  let particles = [];
  let w, h;

  function resize() {
    w = canvas.width = window.innerWidth;
    h = canvas.height = window.innerHeight;
  }
  resize();
  window.addEventListener("resize", resize);

  for (let i = 0; i < 60; i++) {
    particles.push({
      x: Math.random() * w,
      y: Math.random() * h,
      vx: (Math.random() - 0.5) * 0.3,
      vy: (Math.random() - 0.5) * 0.3,
      r: Math.random() * 2 + 0.5,
    });
  }

  function draw() {
    ctx.clearRect(0, 0, w, h);
    const isDark =
      document.documentElement.getAttribute("data-theme") !== "light";
    const color = isDark ? "124,92,252" : "124,92,252";

    particles.forEach((p) => {
      p.x += p.vx;
      p.y += p.vy;
      if (p.x < 0) p.x = w;
      if (p.x > w) p.x = 0;
      if (p.y < 0) p.y = h;
      if (p.y > h) p.y = 0;

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${color},0.3)`;
      ctx.fill();
    });

    // Draw connections
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 150) {
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.strokeStyle = `rgba(${color},${0.08 * (1 - dist / 150)})`;
          ctx.stroke();
        }
      }
    }
    requestAnimationFrame(draw);
  }
  draw();
}

// === Typing Effect ===
function initTypingEffect() {
  const target = document.getElementById("typingTarget");
  if (!target) return;
  const phrases = [
    "Your journey from beginner to professional starts here.",
    "20 roadmaps. 2,000+ free resources. Zero cost.",
    "Track your progress. Bookmark topics. Stay focused.",
    "Learn Frontend, Backend, DevOps, AI, Cybersecurity, and more.",
    "Daily challenges. Skill radar. Interview prep. Project ideas.",
  ];
  let phraseIdx = 0;
  let charIdx = 0;
  let deleting = false;

  function type() {
    const phrase = phrases[phraseIdx];
    if (!deleting) {
      target.textContent = phrase.slice(0, charIdx + 1);
      charIdx++;
      if (charIdx >= phrase.length) {
        deleting = true;
        setTimeout(type, 2000);
        return;
      }
      setTimeout(type, 40);
    } else {
      target.textContent = phrase.slice(0, charIdx - 1);
      charIdx--;
      if (charIdx <= 0) {
        deleting = false;
        phraseIdx = (phraseIdx + 1) % phrases.length;
        setTimeout(type, 400);
        return;
      }
      setTimeout(type, 20);
    }
  }
  type();
}

// === Hamburger Menu ===
function initHamburger() {
  const btn = document.getElementById("hamburger");
  const links = document.getElementById("navLinks");
  if (!btn || !links) return;
  btn.setAttribute("aria-expanded", "false");
  btn.addEventListener("click", () => {
    const isOpen = links.classList.toggle("open");
    btn.setAttribute("aria-expanded", String(isOpen));
  });
  links
    .querySelectorAll("a")
    .forEach((a) => a.addEventListener("click", () => {
      links.classList.remove("open");
      btn.setAttribute("aria-expanded", "false");
    }));
}

// === Back to Top ===
function initBackToTop() {
  const btn = document.getElementById("backToTop");
  if (!btn) return;
  window.addEventListener("scroll", () => {
    btn.classList.toggle("visible", window.scrollY > 400);
  });
  btn.addEventListener("click", () =>
    window.scrollTo({ top: 0, behavior: "smooth" }),
  );
}

// === Scroll Animations ===
function initScrollAnimations() {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add("visible");
          observer.unobserve(e.target);
        }
      });
    },
    { threshold: 0.1 },
  );
  document
    .querySelectorAll("[data-animate], .animate-on-scroll")
    .forEach((el) => observer.observe(el));
}

// === Animated Counters ===
function initCounters() {
  const counters = document.querySelectorAll(".stat-number[data-target]");
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          animateCounter(e.target);
          observer.unobserve(e.target);
        }
      });
    },
    { threshold: 0.5 },
  );
  counters.forEach((c) => observer.observe(c));
}

function animateCounter(el) {
  const target = parseInt(el.dataset.target);
  const duration = 2000;
  const start = performance.now();
  function update(now) {
    const elapsed = now - start;
    const progress = Math.min(elapsed / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    el.textContent = Math.floor(target * eased);
    if (progress < 1) requestAnimationFrame(update);
    else el.textContent = target;
  }
  requestAnimationFrame(update);
}

// === FAQ Accordion ===
function initFAQ() {
  document.querySelectorAll(".faq-question").forEach((btn) => {
    btn.setAttribute("aria-expanded", "false");
    btn.addEventListener("click", () => {
      const item = btn.parentElement;
      const wasActive = item.classList.contains("active");
      document
        .querySelectorAll(".faq-item")
        .forEach((i) => {
          i.classList.remove("active");
          i.querySelector(".faq-question")?.setAttribute("aria-expanded", "false");
        });
      if (!wasActive) {
        item.classList.add("active");
        btn.setAttribute("aria-expanded", "true");
      }
    });
  });
}

// === Landing Page: Roadmaps Grid ===
async function initLandingRoadmaps() {
  const grid = document.getElementById("roadmapsGrid");
  if (!grid) return;

  let roadmapIndex = [];
  try {
    const response = await fetch("roadmaps/index.json");
    if (response.ok) roadmapIndex = await response.json();
  } catch {}
  const indexById = new Map(roadmapIndex.map((roadmap) => [roadmap.id, roadmap]));

  for (const rm of ROADMAPS) {
    let nodeCount = 0;
    let resourceCount = 0;
    try {
      const resp = await fetch(`roadmaps/${encodeURIComponent(rm.slug)}.json`);
      if (!resp.ok) throw new Error("Unable to load roadmap");
      const data = await resp.json();
      nodeCount = data.nodes.length;
      resourceCount = data.nodes.reduce(
        (sum, n) => sum + n.resources.length,
        0,
      );
    } catch (e) {}

    const card = document.createElement("a");
    card.href = `roadmap.html?roadmap=${encodeURIComponent(rm.slug)}`;
    card.className = "roadmap-card";
    card.dataset.roadmapSlug = rm.slug;
    card.dataset.difficulty = String(indexById.get(rm.slug)?.difficulty || "").toLowerCase();
    card.setAttribute("data-animate", "");
    card.innerHTML = `
            <span class="roadmap-card-icon">${escapeHTML(rm.icon)}</span>
            <h3>${escapeHTML(rm.title)}</h3>
            <p>${nodeCount} topics • ${resourceCount} free resources</p>
            <div class="roadmap-card-meta">
                <span>📖 Free</span>
                <span>📊 ${nodeCount} nodes</span>
            </div>
        `;
    grid.appendChild(card);
  }

  const search = document.getElementById("roadmapSearch");
  const filters = document.getElementById("difficultyFilters");
  let activeDifficulty = "all";
  const filterRoadmaps = () => {
    const query = search?.value.trim().toLowerCase() || "";
    grid.querySelectorAll(".roadmap-card").forEach((card) => {
      const matchesSearch = card.textContent.toLowerCase().includes(query);
      const matchesDifficulty = activeDifficulty === "all" || card.dataset.difficulty === activeDifficulty;
      card.hidden = !matchesSearch || !matchesDifficulty;
    });
  };
  search?.addEventListener("input", filterRoadmaps);
  filters?.querySelectorAll(".pill").forEach((button) => {
    button.addEventListener("click", () => {
      filters.querySelectorAll(".pill").forEach((pill) => pill.classList.remove("active"));
      button.classList.add("active");
      activeDifficulty = button.dataset.diff || "all";
      filterRoadmaps();
    });
  });
  initScrollAnimations();
}

// === Roadmap Viewer ===
async function initRoadmapViewer() {
  const params = new URLSearchParams(window.location.search);
  const slug = params.get("roadmap");
  if (!isValidRoadmapSlug(slug)) {
    window.location.href = "index.html";
    return;
  }

  let data;
  try {
    const resp = await fetch(`roadmaps/${encodeURIComponent(slug)}.json`);
    data = await resp.json();
    if (!data || !Array.isArray(data.nodes)) throw new Error("Invalid roadmap data");
  } catch (e) {
    window.location.href = "index.html";
    return;
  }

  document.title = `${data.title} — DevRoadmaps`;
  document.getElementById("roadmapIcon").textContent = data.icon || "";
  document.getElementById("roadmapTitle").textContent = data.title;
  document.getElementById("roadmapDesc").textContent = data.description || "";

  // Community features
  const ratingMgr =
    typeof initRatings === "function" ? initRatings(slug) : null;
  function getRating(nodeId, resIdx) {
    return ratingMgr ? ratingMgr.getRating(nodeId, resIdx) : 0;
  }

  // Learner count — show your own progress
  function updateLearnerCount(done, total) {
    const el = document.getElementById("learnerCount");
    if (el) el.textContent = `${done}/${total} topics completed`;
  }

  const progressKey = `progress-${slug}`;
  const savedProgress = readStoredJSON(progressKey, {});
  let completed = savedProgress && typeof savedProgress === "object" && !Array.isArray(savedProgress)
    ? savedProgress
    : {};

  function saveProgress() {
    localStorage.setItem(progressKey, JSON.stringify(completed));
    updateProgress();
  }

  function updateProgress() {
    const total = data.nodes.length;
    const done = Object.keys(completed).filter((k) => completed[k]).length;
    const pct = total > 0 ? Math.round((done / total) * 100) : 0;
    document.getElementById("progressFill").style.width = pct + "%";
    document.getElementById("progressText").textContent = pct + "%";
    updateLearnerCount(done, total);
  }

  function renderNodes(nodes) {
    const container = document.getElementById("roadmapNodes");
    container.innerHTML = "";

    nodes.forEach((node, idx) => {
      // Connector
      if (idx > 0) {
        const conn = document.createElement("div");
        conn.className = "node-connector";
        container.appendChild(conn);
      }

      const el = document.createElement("div");
      el.className = "node" + (completed[node.id] ? " completed" : "");
      el.dataset.category = node.category;
      el.dataset.id = node.id;

      const badgeClass = `badge-${escapeHTML(node.category)}`;
      const diff = escapeHTML(node.difficulty || "Beginner");

      let resourcesHtml = "";
      const typeIcons = {
        docs: "📖",
        video: "🎥",
        course: "🎯",
        tool: "🔧",
        tutorial: "🛠️",
      };
      node.resources.forEach((res, ri) => {
        const icon = typeIcons[res.type] || "📖";
        const rating = clampInt(
          typeof getRating === "function" ? getRating(node.id, ri) : 0,
          0,
          5,
        );
        let starsHtml = "";
        if (rating > 0) {
          starsHtml =
            '<span class="resource-rating">' +
            "★".repeat(rating) +
            "☆".repeat(5 - rating) +
            "</span>";
        }
        const resourceUrl = safeUrl(res.url);
        if (!resourceUrl) return;
        resourcesHtml += `<a href="${escapeHTML(resourceUrl)}" target="_blank" rel="noopener noreferrer" class="resource-link" data-type="${escapeHTML(res.type)}">
                    <span>${icon}</span>
                    <span>${escapeHTML(res.title)}</span>
                    <span class="resource-type">${escapeHTML(res.type)}</span>
                    ${starsHtml}
                </a>`;
      });

      el.innerHTML = `
                <div class="node-header">
                    <span class="node-icon">${escapeHTML(node.icon)}</span>
                    <span class="node-title">${escapeHTML(node.title)}</span>
                    <span class="node-badge ${badgeClass}">${escapeHTML(node.category)}</span>
                    <span class="node-expand-icon">▶</span>
                    <button class="bookmark-btn" data-node-id="${escapeHTML(node.id)}" title="Bookmark" aria-label="Toggle bookmark">${isBookmarked(node.id, slug) ? "⭐" : "☆"}</button>
                </div>
                <div class="node-body">
                    <div class="node-content">
                        <p class="node-desc">${escapeHTML(node.description)}</p>
                        <div class="node-resources">${resourcesHtml}</div>
                        <button class="btn btn-sm mark-complete" style="margin-top:12px">
                            ${completed[node.id] ? "✅ Completed" : "☐ Mark Complete"}
                        </button>
                    </div>
                </div>
            `;

      // Expand on header click
      el.querySelector(".node-header").addEventListener("click", (e) => {
        if (e.target.closest(".mark-complete")) return;
        el.classList.toggle("expanded");
      });

      // Mark complete
      el.querySelector(".mark-complete").addEventListener("click", () => {
        completed[node.id] = !completed[node.id];
        el.classList.toggle("completed", completed[node.id]);
        el.querySelector(".mark-complete").textContent = completed[node.id]
          ? "✅ Completed"
          : "☐ Mark Complete";
        saveProgress();
        updateMinimap();
      });

      // Bookmark
      const bookmarkBtn = el.querySelector(".bookmark-btn");
      if (bookmarkBtn) {
        bookmarkBtn.addEventListener("click", (event) => {
          event.stopPropagation();
          const bookmarked = toggleBookmark(node.id, slug);
          bookmarkBtn.textContent = bookmarked ? "⭐" : "☆";
        });
      }

      container.appendChild(el);
    });

    updateProgress();
  }

  // Minimap
  function renderMinimap(nodes) {
    const container = document.getElementById("minimapContent");
    container.innerHTML = '<div class="minimap-title">Topics</div>';
    nodes.forEach((node) => {
      const el = document.createElement("div");
      el.className = "minimap-node" + (completed[node.id] ? " completed" : "");
      el.dataset.id = node.id;
      el.textContent = `${node.icon} ${node.title}`;
      el.addEventListener("click", () => {
        [...document.querySelectorAll(".node")]
          .find((roadmapNode) => roadmapNode.dataset.id === node.id)
          ?.scrollIntoView({ behavior: "smooth", block: "center" });
      });
      container.appendChild(el);
    });
  }

  function updateMinimap() {
    document.querySelectorAll(".minimap-node").forEach((el) => {
      el.classList.toggle("completed", !!completed[el.dataset.id]);
    });
  }

  // Active minimap node on scroll
  function initMinimapScroll() {
    if (minimapObserver) minimapObserver.disconnect();
    minimapObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            document
              .querySelectorAll(".minimap-node")
              .forEach((n) => n.classList.remove("active"));
            [...document.querySelectorAll(".minimap-node")]
              .find((node) => node.dataset.id === e.target.dataset.id)
              ?.classList.add("active");
          }
        });
      },
      { threshold: 0.5 },
    );
    document.querySelectorAll(".node").forEach((n) => minimapObserver.observe(n));
  }

  let minimapObserver;
  renderNodes(data.nodes);
  renderMinimap(data.nodes);
  initMinimapScroll();

  // Search
  document.getElementById("searchInput").addEventListener("input", (e) => {
    const q = e.target.value.toLowerCase();
    const filtered = data.nodes.filter(
      (n) =>
        n.title.toLowerCase().includes(q) ||
        n.description.toLowerCase().includes(q),
    );
    renderNodes(filtered);
    renderMinimap(filtered);
    initMinimapScroll();
  });

  // Filter
  document.querySelectorAll(".filter-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document
        .querySelectorAll(".filter-btn")
        .forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      const filter = btn.dataset.filter;
      const filtered =
        filter === "all"
          ? data.nodes
          : data.nodes.filter((n) => n.category === filter);
      renderNodes(filtered);
      renderMinimap(filtered);
      initMinimapScroll();
    });
  });

  // Reset
  document.getElementById("resetBtn").addEventListener("click", () => {
    if (confirm("Reset all progress for this roadmap?")) {
      completed = {};
      saveProgress();
      renderNodes(data.nodes);
      renderMinimap(data.nodes);
      initMinimapScroll();
    }
  });

  // Print
  document.getElementById("printBtn").addEventListener("click", () => {
    document
      .querySelectorAll(".node")
      .forEach((n) => n.classList.add("expanded"));
    setTimeout(() => window.print(), 300);
  });

  // Expand All
  let allExpanded = false;
  document.getElementById("expandAllBtn").addEventListener("click", () => {
    allExpanded = !allExpanded;
    document
      .querySelectorAll(".node")
      .forEach((n) => n.classList.toggle("expanded", allExpanded));
    document.getElementById("expandAllBtn").textContent = allExpanded
      ? "Collapse All"
      : "Expand All";
  });

  // Keyboard navigation
  let currentIdx = -1;
  document.addEventListener("keydown", (e) => {
    if (e.target.matches("input, textarea, select, button, [contenteditable='true']")) return;
    const nodes = document.querySelectorAll(".node");
    if (e.key === "ArrowDown") {
      e.preventDefault();
      currentIdx = Math.min(currentIdx + 1, nodes.length - 1);
      nodes[currentIdx]?.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      currentIdx = Math.max(currentIdx - 1, 0);
      nodes[currentIdx]?.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });
    } else if (e.key === "Enter" && currentIdx >= 0) {
      nodes[currentIdx]?.classList.toggle("expanded");
    } else if (e.key === " " && currentIdx >= 0) {
      e.preventDefault();
      const btn = nodes[currentIdx]?.querySelector(".mark-complete");
      if (btn) btn.click();
    }
  });
}

// === Init ===
document.addEventListener("DOMContentLoaded", () => {
  initParticles();
  initTheme();
  initTypingEffect();
  initHamburger();
  initBackToTop();
  initFAQ();
  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("./sw.js").catch(() => {});
  }

  const isRoadmapPage = document.querySelector(".roadmap-page");
  if (isRoadmapPage) {
    initRoadmapViewer();
  } else {
    initCounters();
    initLandingRoadmaps();
  }

  initScrollAnimations();
});

// Theme toggle
const initTheme = () => {
  const themeToggleBtn = document.getElementById("theme-toggle");

  const setTheme = (isDark) => {
    const darkIcon = document.getElementById("theme-toggle-dark-icon");
    const lightIcon = document.getElementById("theme-toggle-light-icon");

    if (isDark) {
      document.documentElement.classList.add("dark");
      document.documentElement.setAttribute("data-theme", "dark");
      if (darkIcon) darkIcon.classList.add("hidden");
      if (lightIcon) lightIcon.classList.remove("hidden");
      try { localStorage.setItem("color-theme", "dark"); } catch {}
    } else {
      document.documentElement.classList.remove("dark");
      document.documentElement.setAttribute("data-theme", "light");
      if (lightIcon) lightIcon.classList.add("hidden");
      if (darkIcon) darkIcon.classList.remove("hidden");
      try { localStorage.setItem("color-theme", "light"); } catch {}
    }
  };

  let savedTheme = null;
  try {
    savedTheme = localStorage.getItem("color-theme");
  } catch {}
  const systemPrefersDark = window.matchMedia(
    "(prefers-color-scheme: dark)"
  ).matches;
  const isCurrentlyDark =
    savedTheme === "dark" || (!savedTheme && systemPrefersDark);
  setTheme(isCurrentlyDark);

  if (themeToggleBtn) {
    themeToggleBtn.onclick = () => {
      const isDarkNow = document.documentElement.classList.contains("dark");
      setTheme(!isDarkNow);
    };
  }

  const legacyToggle = document.getElementById("themeToggle");
  if (legacyToggle) {
    legacyToggle.textContent = isCurrentlyDark ? "☀️" : "🌙";
    legacyToggle.onclick = () => {
      const isDarkNow = document.documentElement.classList.contains("dark");
      setTheme(!isDarkNow);
      legacyToggle.textContent = isDarkNow ? "☀️" : "🌙";
    };
  }
};
