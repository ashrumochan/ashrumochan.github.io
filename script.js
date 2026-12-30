(() => {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const year = document.querySelector("[data-year]");
  if (year) year.textContent = String(new Date().getFullYear());

  const root = document.documentElement;
  const params = new URLSearchParams(location.search);
  const savedTheme = params.get("theme") || localStorage.getItem("theme");
  const preferLight = window.matchMedia("(prefers-color-scheme: light)").matches;
  const initial = savedTheme || (preferLight ? "light" : "dark");
  root.setAttribute("data-theme", initial);
  syncThemeMeta(initial);

  const toggleTheme = () => {
    const next = root.getAttribute("data-theme") === "light" ? "dark" : "light";
    root.setAttribute("data-theme", next);
    localStorage.setItem("theme", next);
    syncThemeMeta(next);
  };
  document.querySelectorAll("[data-theme-toggle]").forEach((btn) => {
    btn.addEventListener("click", () => {
      toggleTheme();
      if (btn.closest("[data-mobile-menu]")) closeMenu();
    });
  });

  function syncThemeMeta(theme) {
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", theme === "light" ? "#f3eee4" : "#0b0a08");
  }

  const nav = document.querySelector("[data-nav]");
  const progress = document.querySelector(".scroll-progress span");
  const sections = [...document.querySelectorAll("main section[id]")];
  const navLinks = [...document.querySelectorAll(".nav-links a")];

  const onScroll = () => {
    const y = window.scrollY;
    nav?.classList.toggle("scrolled", y > 12);
    const doc = document.documentElement;
    const max = doc.scrollHeight - window.innerHeight;
    if (progress && max > 0) progress.style.width = `${(y / max) * 100}%`;

    const marker = y + window.innerHeight * 0.32;
    let current = sections[0]?.id;
    for (const section of sections) {
      if (section.offsetTop <= marker) current = section.id;
    }
    navLinks.forEach((link) => {
      link.classList.toggle("active", link.getAttribute("href") === `#${current}`);
    });
  };
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  document.querySelectorAll(".hero .reveal").forEach((el) => el.classList.add("visible"));
  const revealInView = () => {
    document.querySelectorAll(".reveal:not(.visible)").forEach((el) => {
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight - 48 && rect.bottom > 0) {
        el.classList.add("visible");
      }
    });
  };
  revealInView();
  requestAnimationFrame(revealInView);
  window.addEventListener("load", revealInView);
  if (!reduceMotion) {
    const reveals = document.querySelectorAll(".reveal:not(.visible)");
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -8% 0px" }
    );
    reveals.forEach((el) => observer.observe(el));
  } else {
    document.querySelectorAll(".reveal").forEach((el) => el.classList.add("visible"));
  }

  const stats = document.querySelectorAll("[data-count]");
  const countObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        animateCount(entry.target);
        countObserver.unobserve(entry.target);
      });
    },
    { threshold: 0.4 }
  );
  stats.forEach((el) => countObserver.observe(el));

  function animateCount(el) {
    const target = Number(el.dataset.count);
    const suffix = el.dataset.suffix || "";
    if (reduceMotion) {
      el.textContent = `${target}${suffix}`;
      return;
    }
    const start = performance.now();
    const duration = 1100;
    const tick = (now) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      el.textContent = `${Math.round(target * eased)}${suffix}`;
      if (t < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  const notes = {
    source:
      "100+ Kafka topics on Confluent Cloud, plus SaaS and file feeds — the raw events of a global trading house.",
    bronze:
      "Staging on BigQuery / GCS: 290+ TB, about 400 billion rows, ingesting ~250 GB a day — nearly 4× the 2022 rate.",
    silver:
      "dbt models for positions, orders, and pricing. Dataplex quality at bronze-to-silver. Schema Registry PII flags become BigQuery policy tags.",
    gold:
      "Curated products for Finance, Marketing, and Data Science — trading positions, order history, pricing, and regulatory reports.",
  };
  const noteEl = document.querySelector("[data-layer-note]");
  document.querySelectorAll("[data-layer]").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("[data-layer]").forEach((other) => {
        other.setAttribute("aria-pressed", other === btn ? "true" : "false");
      });
      if (noteEl) noteEl.textContent = notes[btn.dataset.layer] || notes.gold;
    });
  });

  document.querySelectorAll("[data-job]").forEach((job) => {
    const toggle = job.querySelector(".job-toggle");
    toggle?.addEventListener("click", () => {
      const open = job.classList.toggle("open");
      toggle.setAttribute("aria-expanded", String(open));
    });
  });

  const menu = document.querySelector("[data-mobile-menu]");
  const menuToggle = document.querySelector("[data-menu-toggle]");
  const closeMenu = () => {
    menu?.setAttribute("hidden", "");
    menuToggle?.setAttribute("aria-expanded", "false");
    menuToggle?.setAttribute("aria-label", "Open menu");
  };
  menuToggle?.addEventListener("click", () => {
    const open = menu?.hasAttribute("hidden");
    if (open) {
      menu.removeAttribute("hidden");
      menuToggle.setAttribute("aria-expanded", "true");
      menuToggle.setAttribute("aria-label", "Close menu");
    } else closeMenu();
  });
  menu?.querySelectorAll("a").forEach((link) => link.addEventListener("click", closeMenu));

  const toast = document.querySelector("[data-toast]");
  const showToast = (message) => {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("show");
    window.setTimeout(() => toast.classList.remove("show"), 1800);
  };
  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText("erashru@gmail.com");
      showToast("Email copied");
    } catch {
      showToast("erashru@gmail.com");
    }
  };
  document.querySelector("[data-copy-email]")?.addEventListener("click", copyEmail);

  const clock = document.querySelector("[data-clock]");
  const stamp = () => {
    if (!clock) return;
    const time = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Asia/Kolkata",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    }).format(new Date());
    clock.textContent = `Bengaluru ${time} IST`;
  };
  stamp();
  window.setInterval(stamp, 30000);

  if (!reduceMotion) {
    window.addEventListener(
      "pointermove",
      (event) => {
        document.body.style.setProperty("--spot-x", `${event.clientX}px`);
        document.body.style.setProperty("--spot-y", `${event.clientY}px`);
      },
      { passive: true }
    );

    document.querySelectorAll(".magnetic").forEach((btn) => {
      btn.addEventListener("pointermove", (event) => {
        const rect = btn.getBoundingClientRect();
        const x = event.clientX - rect.left - rect.width / 2;
        const y = event.clientY - rect.top - rect.height / 2;
        btn.style.transform = `translate(${x * 0.18}px, ${y * 0.22}px)`;
      });
      btn.addEventListener("pointerleave", () => {
        btn.style.transform = "";
      });
    });
  }

  const palette = document.querySelector("[data-palette]");
  const paletteInput = document.querySelector("[data-palette-input]");
  const paletteList = document.querySelector("[data-palette-list]");
  const commands = [
    { label: "About", hint: "Section", run: () => go("#about") },
    { label: "Selected work", hint: "Section", run: () => go("#work") },
    { label: "Expertise", hint: "Section", run: () => go("#expertise") },
    { label: "Experience", hint: "Section", run: () => go("#experience") },
    { label: "Contact", hint: "Section", run: () => go("#contact") },
    { label: "Copy email", hint: "erashru@gmail.com", run: copyEmail },
    { label: "Download resume", hint: "PDF", run: () => window.open("./Ashrumochan-Behera-Resume.pdf") },
    { label: "Open LinkedIn", hint: "Profile", run: () => window.open("https://linkedin.com/in/ashrumochan-behera", "_blank") },
    { label: "Toggle theme", hint: "Light / dark", run: toggleTheme },
  ];
  let selected = 0;
  let visible = commands;

  function go(hash) {
    closePalette();
    closeMenu();
    document.querySelector(hash)?.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" });
  }

  function renderPalette() {
    if (!paletteList) return;
    paletteList.innerHTML = visible
      .map(
        (item, index) =>
          `<li><button type="button" aria-selected="${index === selected}">${item.label}<span class="hint">${item.hint}</span></button></li>`
      )
      .join("");
    paletteList.querySelectorAll("button").forEach((btn, index) => {
      btn.addEventListener("click", () => visible[index].run());
      btn.addEventListener("mouseenter", () => {
        selected = index;
        renderPalette();
      });
    });
  }

  function openPalette() {
    visible = commands;
    selected = 0;
    if (paletteInput) paletteInput.value = "";
    renderPalette();
    palette?.showModal();
    paletteInput?.focus();
  }

  function closePalette() {
    palette?.close();
  }

  document.querySelector("[data-palette-open]")?.addEventListener("click", openPalette);

  window.addEventListener("keydown", (event) => {
    const key = event.key.toLowerCase();
    if ((event.metaKey || event.ctrlKey) && key === "k") {
      event.preventDefault();
      palette?.open ? closePalette() : openPalette();
    }
    if (!palette?.open) return;
    if (event.key === "Escape") closePalette();
    if (!visible.length) return;
    if (event.key === "ArrowDown") {
      event.preventDefault();
      selected = (selected + 1) % visible.length;
      renderPalette();
    }
    if (event.key === "ArrowUp") {
      event.preventDefault();
      selected = (selected - 1 + visible.length) % visible.length;
      renderPalette();
    }
    if (event.key === "Enter" && visible[selected]) {
      event.preventDefault();
      visible[selected].run();
    }
  });

  paletteInput?.addEventListener("input", () => {
    const q = paletteInput.value.toLowerCase().trim();
    visible = commands.filter((item) => `${item.label} ${item.hint}`.toLowerCase().includes(q));
    selected = 0;
    renderPalette();
  });

  palette?.addEventListener("click", (event) => {
    if (event.target === palette) closePalette();
  });
})();
