/* Raymond Gray — shared site behaviour */

(function () {
  /* === Apply persisted tweaks ASAP to avoid flash === */
  try {
    const saved = JSON.parse(localStorage.getItem("rg_tweaks") || "{}");
    const root = document.documentElement;
    if (saved.accent) root.setAttribute("data-accent", saved.accent);
    if (saved.type) root.setAttribute("data-type", saved.type);
    if (saved.density) root.setAttribute("data-density", saved.density);
    if (saved.motion != null) root.style.setProperty("--motion-scale", String(saved.motion));
  } catch (e) {}

  /* === Inject shared chrome (nav + footer) === */
  const PAGES = [
    { idx: "01", label: "Index", href: "index.html" },
    { idx: "02", label: "Integrated Facility Management", href: "ifm.html" },
    { idx: "03", label: "Technical Services", href: "technical.html" },
    { idx: "04", label: "Workplace Support", href: "workplace.html" },
    { idx: "05", label: "Hospitality & Housekeeping", href: "hospitality.html" },
    { idx: "06", label: "EV & Automotive Services", href: "ev.html" },
    { idx: "07", label: "Specialist & Bespoke", href: "specialist.html" },
    { idx: "08", label: "About & Studio", href: "about.html" },
    { idx: "09", label: "Pre-Mobilisation Form", href: "pre-mobilisation.html" },
  ];

  function buildChrome() {
    // 1. TOP NAV
    const nav = document.createElement("header");
    nav.className = "topnav";
    
    const here = location.pathname.split("/").pop() || "index.html";
    const cur = PAGES.find(p => p.href === here) || PAGES[0];

    nav.innerHTML = `
      <a href="index.html" class="wordmark" aria-label="Raymond Gray home">
        RAYMOND GRAY
      </a>

      <div class="nav-section-title" data-nav-title>Home</div>

      <div class="nav-actions">
        <nav class="motion-tabs">
          <div class="pill" data-pill></div>
          ${PAGES.slice(0, 5).map(p => `
            <a href="${p.href}" class="${p.href === here ? 'is-active' : ''}" data-nav-link>
              ${p.label.split(' ')[0]}
            </a>
          `).join("")}
        </nav>

        <button class="menu-btn" type="button" data-action="open-menu" aria-label="Open menu">
          <span>Menu</span>
          <div class="rg-lines" aria-hidden="true" style="width:28px; height:12px; position:relative;">
            <style>
              .rg-lines::before, .rg-lines::after { content: ""; position: absolute; left: 0; right: 0; height: 1px; background: currentColor; transition: transform 400ms; }
              .rg-lines::before { top: 2px; } .rg-lines::after { bottom: 2px; }
              .menu-btn:hover .rg-lines::before { transform: translateY(-1px); }
              .menu-btn:hover .rg-lines::after { transform: translateY(1px); }
            </style>
          </div>
        </button>
      </div>
    `;

    // 2. SIDEBAR
    const sidebar = document.createElement("aside");
    sidebar.className = "sidebar";
    sidebar.innerHTML = `
      <div class="sidebar-nav">
        <a href="index.html" class="sidebar-link">
          <span class="icon">01</span>
          <span class="label">Overview</span>
        </a>
        <a href="ifm.html" class="sidebar-link">
          <span class="icon">02</span>
          <span class="label">Integrated FM</span>
        </a>
        <a href="technical.html" class="sidebar-link">
          <span class="icon">03</span>
          <span class="label">Technical Services</span>
        </a>
        <a href="workplace.html" class="sidebar-link">
          <span class="icon">04</span>
          <span class="label">Workplace Support</span>
        </a>
        <a href="hospitality.html" class="sidebar-link">
          <span class="icon">05</span>
          <span class="label">Hospitality & Hygiene</span>
        </a>
        <a href="ev.html" class="sidebar-link">
          <span class="icon">06</span>
          <span class="label">EV & Automotive</span>
        </a>
        <a href="specialist.html" class="sidebar-link">
          <span class="icon">07</span>
          <span class="label">Specialist & Bespoke</span>
        </a>
      </div>
      <div style="margin-top:auto; padding-bottom: 20px;">
        <a href="pre-mobilisation.html" class="sidebar-link" style="color:var(--accent)">
          <span class="icon">↗</span>
          <span class="label">Portal Access</span>
        </a>
      </div>
    `;

    // 3. OVERLAY MENU (existing but slightly updated)
    const overlay = document.createElement("div");
    overlay.className = "overlay";
    overlay.setAttribute("aria-hidden", "true");
    overlay.innerHTML = `
      <div class="overlay-head">
        <a href="index.html" class="wordmark">RAYMOND GRAY</a>
        <button class="overlay-close" type="button" data-action="close-menu" aria-label="Close menu">
          <span>Close</span>
          <div class="rg-x" style="width:28px; height:12px; position:relative;">
             <style>
               .rg-x::before, .rg-x::after { content: ""; position: absolute; left: 0; right: 0; top: 50%; height: 1px; background: currentColor; }
               .rg-x::before { transform: rotate(45deg); } .rg-x::after { transform: rotate(-45deg); }
             </style>
          </div>
        </button>
      </div>
      <div class="overlay-body">
        <nav class="overlay-nav" aria-label="Primary">
          <ol>
            ${PAGES.map((p, i) => `
              <li>
                <a href="${p.href}" style="--d:${i * 60}ms">
                  <span class="idx">${p.idx}</span>
                  <span>${p.label}</span>
                </a>
              </li>
            `).join("")}
          </ol>
        </nav>
        <aside class="overlay-side">
          <div>
            <div class="label" style="margin-bottom:14px">Inquiries</div>
            <a href="mailto:hello@raymond-gray.com" style="font-size:18px">hello@raymond-gray.com</a>
          </div>
          <div>
            <div class="label" style="margin-bottom:14px">Portals</div>
            <ul style="list-style:none; padding:0; margin:0; display:flex; flex-direction:column; gap:12px; font-size:14px;">
              <li><a href="pre-mobilisation.html">Pre-Mobilisation Form →</a></li>
              <li><a href="#">Client Portal →</a></li>
              <li><a href="#">Technician Portal →</a></li>
            </ul>
          </div>
        </aside>
      </div>
    `;

    const foot = document.createElement("footer");
    foot.className = "foot";
    foot.innerHTML = `
      <div class="foot-grid">
        <div>
          <p class="bigword">The difference is<br>in the <em>detail</em>.</p>
          <a href="pre-mobilisation.html" class="btn btn--ghost-light">
            <span>Schedule an Assessment</span>
            <span class="arrow">→</span>
          </a>
        </div>
        <div>
          <h3>Sitemap</h3>
          <ul>
            ${PAGES.map(p => `<li><a href="${p.href}">${p.label}</a></li>`).join("")}
          </ul>
        </div>
        <div>
          <h3>Contact</h3>
          <ul>
            <li><a href="mailto:engineering@raymond-gray.org">engineering@raymond-gray.org</a></li>
            <li><a href="mailto:buildmaint@raymond-gray.org">buildmaint@raymond-gray.org</a></li>
            <li><a href="mailto:interiors@raymond-gray.org">interiors@raymond-gray.org</a></li>
          </ul>
        </div>
        <div>
          <h3>Location</h3>
          <ul>
            <li>Accra, Ghana</li>
            <li>UK Engineering Standards</li>
            <li>24/7 Response</li>
          </ul>
        </div>
      </div>
      <div class="foot-bottom">
        <span>© ${new Date().getFullYear()} Raymond Gray Ltd</span>
        <span>Premium Facility Management</span>
      </div>
    `;

    document.body.prepend(nav);
    document.body.appendChild(sidebar);
    document.body.appendChild(foot);
    document.body.appendChild(overlay);

    // Motion Tabs Logic
    const pill = nav.querySelector("[data-pill]");
    const links = nav.querySelectorAll("[data-nav-link]");
    const updatePill = (target) => {
      if (!target || !pill) return;
      const rect = target.getBoundingClientRect();
      const parentRect = target.parentElement.getBoundingClientRect();
      pill.style.width = `${rect.width}px`;
      pill.style.left = `${rect.left - parentRect.left}px`;
    };

    const activeLink = nav.querySelector("[data-nav-link].is-active");
    if (activeLink) setTimeout(() => updatePill(activeLink), 100);

    links.forEach(link => {
      link.addEventListener("mouseenter", (e) => updatePill(e.target));
      link.addEventListener("mouseleave", () => updatePill(activeLink));
    });

    // Scroll Logic
    const sectionTitle = nav.querySelector("[data-nav-title]");
    window.addEventListener("scroll", () => {
      const scrolled = window.scrollY > 50;
      nav.classList.toggle("is-scrolled", scrolled);

      // Dynamic Title
      const sections = document.querySelectorAll("section[data-screen-label]");
      let currentSection = "Home";
      sections.forEach(sec => {
        const rect = sec.getBoundingClientRect();
        if (rect.top < 150) {
          currentSection = sec.getAttribute("data-screen-label").split(" / ").pop();
        }
      });
      if (sectionTitle) sectionTitle.textContent = currentSection;
    });

    // Wire menu
    const open = () => { overlay.classList.add("is-open"); overlay.setAttribute("aria-hidden", "false"); document.body.style.overflow = "hidden"; };
    const close = () => { overlay.classList.remove("is-open"); overlay.setAttribute("aria-hidden", "true"); document.body.style.overflow = ""; };
    document.querySelectorAll('[data-action="open-menu"]').forEach(b => b.addEventListener("click", open));
    document.querySelectorAll('[data-action="close-menu"]').forEach(b => b.addEventListener("click", close));
  }

  /* === Reveal observer === */
  function initReveals() {
    const targets = document.querySelectorAll(".r-fade, .r-clip, .r-line, .r-img, [data-reveal]");
    if (!("IntersectionObserver" in window)) {
      targets.forEach(el => el.classList.add("is-revealed"));
      return;
    }
    const io = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          e.target.classList.add("is-revealed");
          io.unobserve(e.target);
        }
      });
    }, { rootMargin: "-8% 0px -8% 0px", threshold: 0.05 });
    targets.forEach(el => io.observe(el));
  }

  /* === Auto-split headlines into reveal lines === */
  // For elements with [data-split="lines"], wrap each child line.
  // For [data-split="words"], wrap each word.
  function autoSplit() {
    document.querySelectorAll('[data-split="words"]').forEach(el => {
      if (el.dataset.splitDone) return;
      const text = el.textContent;
      el.textContent = "";
      text.split(/(\s+)/).forEach((tok, i) => {
        if (/^\s+$/.test(tok)) {
          el.appendChild(document.createTextNode(tok));
        } else if (tok.length) {
          const span = document.createElement("span");
          span.className = "r-line";
          span.style.setProperty("--rd", `${i * 40}ms`);
          const inner = document.createElement("span");
          inner.textContent = tok;
          span.appendChild(inner);
          el.appendChild(span);
        }
      });
      el.dataset.splitDone = "1";
    });
  }

  /* === Page enter sequencing === */
  function pageEnter() {
    document.documentElement.classList.add("is-entering");
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        document.documentElement.classList.add("is-entered");
        // Reveal anything in initial viewport even before observer fires
        document.querySelectorAll(".r-fade, .r-clip, .r-line, .r-img").forEach(el => {
          const rect = el.getBoundingClientRect();
          if (rect.top < window.innerHeight * 0.95) el.classList.add("is-revealed");
        });
      });
    });
  }

  function init() {
    buildChrome();
    autoSplit();
    initReveals();
    pageEnter();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }

  // Tweaks panel hooks expected globally
  window.RG = window.RG || {};
  window.RG.applyTweaks = function (t) {
    const root = document.documentElement;
    if (t.accent) root.setAttribute("data-accent", t.accent);
    if (t.type) root.setAttribute("data-type", t.type);
    if (t.density) root.setAttribute("data-density", t.density);
    if (t.motion != null) root.style.setProperty("--motion-scale", String(t.motion));
    try { localStorage.setItem("rg_tweaks", JSON.stringify(t)); } catch (e) {}
  };
})();
