/**
 * QuizForge — mobile bottom navigation
 * Injects a fixed bottom bar on small screens; top nav links stay for desktop.
 */
(function () {
  const BREAKPOINT = 768;

  function path() {
    return (window.location.pathname || "/").replace(/\/+$/, "") || "/";
  }

  function isActive(href) {
    const p = path();
    if (href === "/") return p === "/" || p === "";
    if (href === "/library") return p === "/library" || p.startsWith("/library");
    if (href === "#myQuizzes") return p === "/" || p === "";
    return p === href || p.startsWith(href);
  }

  function ensureBar() {
    if (document.getElementById("mobileBottomNav")) return;

    const bar = document.createElement("nav");
    bar.id = "mobileBottomNav";
    bar.className = "mobile-bottom-nav";
    bar.setAttribute("aria-label", "Primary");

    const items = [
      { href: "/", icon: "🏠", label: "Home" },
      { href: "/library", icon: "📚", label: "Library" },
      { href: "/#myQuizzes", icon: "🎮", label: "My quizzes" },
      { href: "#theme", icon: "🌙", label: "Theme", action: "theme" },
    ];

    // Only show logout if auth UI exists on page
    const hasLogout = document.getElementById("logoutBtn");
    if (hasLogout) {
      items.push({ href: "#logout", icon: "↩", label: "Logout", action: "logout" });
    }

    bar.innerHTML = items
      .map((item) => {
        const active = item.action ? false : isActive(item.href.replace("/#myQuizzes", "/"));
        const cls = active ? "mb-item active" : "mb-item";
        if (item.action === "theme") {
          return `<button type="button" class="${cls}" data-action="theme" aria-label="Toggle theme">
            <span class="mb-icon" aria-hidden="true">🌙</span>
            <span class="mb-label">Theme</span>
          </button>`;
        }
        if (item.action === "logout") {
          return `<button type="button" class="${cls}" data-action="logout" aria-label="Log out">
            <span class="mb-icon" aria-hidden="true">↩</span>
            <span class="mb-label">Logout</span>
          </button>`;
        }
        return `<a class="${cls}" href="${item.href}">
          <span class="mb-icon" aria-hidden="true">${item.icon}</span>
          <span class="mb-label">${item.label}</span>
        </a>`;
      })
      .join("");

    bar.querySelectorAll("[data-action='theme']").forEach((btn) => {
      btn.addEventListener("click", () => {
        const t = document.getElementById("themeToggle");
        if (t) t.click();
        else {
          const root = document.documentElement;
          const next = root.getAttribute("data-theme") === "light" ? "dark" : "light";
          if (next === "light") root.setAttribute("data-theme", "light");
          else root.removeAttribute("data-theme");
          try { localStorage.setItem("qf-theme", next); } catch (_) {}
          btn.querySelector(".mb-icon").textContent = next === "light" ? "☀️" : "🌙";
        }
      });
    });

    bar.querySelectorAll("[data-action='logout']").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (window.Auth && typeof Auth.logout === "function") Auth.logout();
        else {
          try {
            localStorage.removeItem("qf_token");
            localStorage.removeItem("qf_user");
          } catch (_) {}
          window.location.href = "/login";
        }
      });
    });

    document.body.appendChild(bar);
    document.body.classList.add("has-mobile-nav");
  }

  function sync() {
    if (window.innerWidth <= BREAKPOINT) {
      ensureBar();
      document.body.classList.add("has-mobile-nav");
    } else {
      document.body.classList.remove("has-mobile-nav");
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", sync);
  } else {
    sync();
  }
  window.addEventListener("resize", sync);
})();
