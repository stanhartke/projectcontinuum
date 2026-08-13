/**
 * Project Continuum — Client interactions
 * Journal entries remain local (localStorage). No network transmission.
 */

(function () {
  "use strict";

  const STORAGE_KEY = "project-continuum-entry";

  /* ---------- Header scroll state ---------- */
  const header = document.getElementById("site-header");
  function updateHeader() {
    if (!header) return;
    header.classList.toggle("scrolled", window.scrollY > 40);
  }
  window.addEventListener("scroll", updateHeader, { passive: true });
  updateHeader();

  /* ---------- Mobile menu ---------- */
  const menuToggle = document.querySelector(".menu-toggle");
  const mobileNav = document.getElementById("mobile-nav");
  if (menuToggle && mobileNav) {
    menuToggle.addEventListener("click", () => {
      const open = menuToggle.getAttribute("aria-expanded") === "true";
      menuToggle.setAttribute("aria-expanded", String(!open));
      mobileNav.classList.toggle("open", !open);
    });
    mobileNav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        menuToggle.setAttribute("aria-expanded", "false");
        mobileNav.classList.remove("open");
      });
    });
  }

  /* ---------- Continuum nodes interaction ---------- */
  const nodes = document.querySelectorAll(".continuum-node");
  const cards = document.querySelectorAll(".continuum-card");

  function setActiveNode(name) {
    nodes.forEach((n) => {
      n.classList.toggle("active", n.dataset.node === name);
    });
    cards.forEach((c) => {
      c.classList.toggle("active", c.dataset.for === name);
    });
  }

  nodes.forEach((node) => {
    node.addEventListener("click", () => setActiveNode(node.dataset.node));
    node.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        setActiveNode(node.dataset.node);
      }
    });
    node.setAttribute("tabindex", "0");
    node.setAttribute("role", "button");
  });

  /* ---------- Journal: local only ---------- */
  const form = document.getElementById("continuum-form");
  const remembering = document.getElementById("remembering-input");
  const living = document.getElementById("living-input");
  const becoming = document.getElementById("becoming-input");
  const saveBtn = document.getElementById("save-entry");
  const exportBtn = document.getElementById("export-entry");
  const printBtn = document.getElementById("print-entry");
  const clearBtn = document.getElementById("clear-entry");
  const statusEl = document.getElementById("save-status");

  function getEntry() {
    return {
      remembering: (remembering && remembering.value.trim()) || "",
      living: (living && living.value.trim()) || "",
      becoming: (becoming && becoming.value.trim()) || "",
      savedAt: new Date().toISOString(),
    };
  }

  function loadEntry() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const data = JSON.parse(raw);
      if (remembering) remembering.value = data.remembering || "";
      if (living) living.value = data.living || "";
      if (becoming) becoming.value = data.becoming || "";
    } catch (_) {
      /* ignore corrupt data */
    }
  }

  function showStatus(msg) {
    if (!statusEl) return;
    statusEl.textContent = msg;
    clearTimeout(showStatus._t);
    showStatus._t = setTimeout(() => {
      statusEl.textContent = "";
    }, 3200);
  }

  if (saveBtn) {
    saveBtn.addEventListener("click", () => {
      const entry = getEntry();
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(entry));
        showStatus("Saved on this device only.");
      } catch (_) {
        showStatus("Could not save (storage may be full or blocked).");
      }
    });
  }

  if (exportBtn) {
    exportBtn.addEventListener("click", () => {
      const entry = getEntry();
      const date = new Date().toLocaleDateString(undefined, {
        year: "numeric",
        month: "long",
        day: "numeric",
      });
      const text = [
        "Project Continuum — Today's Entry",
        date,
        "",
        "Remembering",
        entry.remembering || "(empty)",
        "",
        "Living",
        entry.living || "(empty)",
        "",
        "Becoming",
        entry.becoming || "(empty)",
        "",
        "— Entries remain private. This file was exported from your browser.",
      ].join("\n");

      const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `continuum-${new Date().toISOString().slice(0, 10)}.txt`;
      a.click();
      URL.revokeObjectURL(url);
      showStatus("Exported as text file.");
    });
  }

  if (printBtn) {
    printBtn.addEventListener("click", () => {
      const entry = getEntry();
      const date = new Date().toLocaleDateString(undefined, {
        year: "numeric",
        month: "long",
        day: "numeric",
      });
      const win = window.open("", "_blank");
      if (!win) {
        showStatus("Allow pop-ups to print.");
        return;
      }
      win.document.write(`<!DOCTYPE html><html><head><title>Today's Continuum</title>
        <style>
          body { font-family: Georgia, serif; max-width: 560px; margin: 2rem auto; padding: 0 1rem; color: #111; line-height: 1.6; }
          h1 { font-size: 1.4rem; font-weight: normal; margin-bottom: 0.25rem; }
          .date { color: #666; font-size: 0.9rem; margin-bottom: 2rem; }
          h2 { font-size: 0.75rem; letter-spacing: 0.12em; text-transform: uppercase; color: #888; margin: 1.5rem 0 0.4rem; }
          p { white-space: pre-wrap; margin: 0; }
          .empty { color: #999; font-style: italic; }
        </style></head><body>
        <h1>Project Continuum</h1>
        <p class="date">${date}</p>
        <h2>Remembering</h2>
        <p class="${entry.remembering ? "" : "empty"}">${entry.remembering || "(empty)"}</p>
        <h2>Living</h2>
        <p class="${entry.living ? "" : "empty"}">${entry.living || "(empty)"}</p>
        <h2>Becoming</h2>
        <p class="${entry.becoming ? "" : "empty"}">${entry.becoming || "(empty)"}</p>
        </body></html>`);
      win.document.close();
      win.focus();
      setTimeout(() => {
        win.print();
      }, 250);
    });
  }

  if (clearBtn) {
    clearBtn.addEventListener("click", () => {
      if (remembering) remembering.value = "";
      if (living) living.value = "";
      if (becoming) becoming.value = "";
      try {
        localStorage.removeItem(STORAGE_KEY);
      } catch (_) {}
      showStatus("Cleared.");
    });
  }

  loadEntry();

  /* ---------- Placeholder book link ---------- */
  const getBook = document.getElementById("get-book");
  if (getBook) {
    getBook.addEventListener("click", (e) => {
      e.preventDefault();
      alert("Amazon link will be added when the book is available. Thank you for your interest.");
    });
  }

  /* ---------- Footer year ---------- */
  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* ---------- Ambient audio (user-initiated only) ---------- */
  const audio = document.getElementById("continuum-audio");
  const practiceBtn = document.getElementById("practice-play-btn");
  const ambientPlayer = document.getElementById("ambient-player");
  const ambientPlay = document.getElementById("ambient-play");
  const ambientStatus = document.getElementById("ambient-status");
  const ambientVolume = document.getElementById("ambient-volume");
  const ambientClose = document.getElementById("ambient-close");

  if (audio) {
    audio.volume = 0.35;

    function setPlayingUI(isPlaying) {
      if (practiceBtn) {
        practiceBtn.setAttribute("aria-pressed", String(isPlaying));
        const label = practiceBtn.querySelector(".btn-label");
        if (label) label.textContent = isPlaying ? "Playing…" : "Play while you write";
      }
      if (ambientPlay) {
        ambientPlay.setAttribute("aria-pressed", String(isPlaying));
        ambientPlay.setAttribute("aria-label", isPlaying ? "Pause ambient track" : "Play ambient track");
      }
      if (ambientStatus) {
        ambientStatus.textContent = isPlaying ? "Playing" : "Paused";
      }
      if (ambientPlayer && isPlaying) {
        ambientPlayer.hidden = false;
      }
    }

    function togglePlay() {
      if (audio.paused) {
        const playPromise = audio.play();
        if (playPromise !== undefined) {
          playPromise
            .then(() => setPlayingUI(true))
            .catch(() => {
              // Autoplay blocked or other error — stay paused
              setPlayingUI(false);
            });
        }
      } else {
        audio.pause();
        setPlayingUI(false);
      }
    }

    if (practiceBtn) {
      practiceBtn.addEventListener("click", () => {
        if (ambientPlayer) ambientPlayer.hidden = false;
        togglePlay();
      });
    }

    if (ambientPlay) {
      ambientPlay.addEventListener("click", togglePlay);
    }

    if (ambientVolume) {
      ambientVolume.addEventListener("input", () => {
        audio.volume = parseFloat(ambientVolume.value);
      });
      audio.volume = parseFloat(ambientVolume.value);
    }

    if (ambientClose) {
      ambientClose.addEventListener("click", () => {
        audio.pause();
        setPlayingUI(false);
        if (ambientPlayer) ambientPlayer.hidden = true;
      });
    }

    audio.addEventListener("ended", () => {
      // loop attribute handles restart; status stays playing
    });

    audio.addEventListener("pause", () => {
      if (audio.currentTime > 0 && !audio.ended) {
        // only update if truly paused by user
      }
    });
  }

  /* ---------- Continuum cards on load ---------- */
  // Living starts active — already set in HTML
})();
