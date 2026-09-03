(function () {
  const header = document.querySelector(".site-header");
  const toggle = document.querySelector(".nav-toggle");
  const nav = document.querySelector(".site-nav");

  if (header) {
    const onScroll = () => header.classList.toggle("is-scrolled", window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  if (toggle && nav) {
    const setNav = (open) => {
      nav.classList.toggle("is-open", open);
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    };
    toggle.setAttribute("aria-label", "Open menu");
    toggle.addEventListener("click", () => setNav(!nav.classList.contains("is-open")));
    nav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => setNav(false));
    });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && nav.classList.contains("is-open")) {
        setNav(false);
        toggle.focus();
      }
    });
  }

  const journal = document.querySelector("[data-journal]");
  if (!journal) return;

  const KEY = "stanhartke.continuum.entry.v1";
  const fields = {
    remembering: journal.querySelector("#remembering"),
    living: journal.querySelector("#living"),
    becoming: journal.querySelector("#becoming"),
  };
  const status = journal.querySelector("[data-status]");
  const dateEl = journal.querySelector("[data-date]");
  const dialog = journal.querySelector("[data-confirm]");
  const dialogCard = dialog ? dialog.querySelector(".confirm-card") : null;
  const clearBtn = journal.querySelector("[data-clear]");
  let lastFocus = null;

  const todayLabel = new Intl.DateTimeFormat(undefined, {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  }).format(new Date());
  if (dateEl) dateEl.textContent = todayLabel;

  const setStatus = (text, kind) => {
    if (!status) return;
    status.textContent = text;
    status.dataset.kind = kind || "";
  };

  const read = () => ({
    remembering: fields.remembering.value,
    living: fields.living.value,
    becoming: fields.becoming.value,
    updated: new Date().toISOString(),
  });

  const persist = () => {
    try {
      localStorage.setItem(KEY, JSON.stringify(read()));
    } catch (err) {
      setStatus("Could not save in this browser.", "warn");
    }
  };

  try {
    const saved = JSON.parse(localStorage.getItem(KEY) || "null");
    if (saved) {
      fields.remembering.value = saved.remembering || "";
      fields.living.value = saved.living || "";
      fields.becoming.value = saved.becoming || "";
      if (saved.remembering || saved.living || saved.becoming) {
        setStatus("A previous entry was restored from this browser.");
      }
    }
  } catch (err) {
    /* ignore bad storage */
  }

  Object.values(fields).forEach((el) => {
    el.addEventListener("input", persist);
  });

  journal.querySelector("[data-save]")?.addEventListener("click", () => {
    persist();
    setStatus("Saved on this device. Nothing was sent anywhere.");
  });

  journal.querySelector("[data-export]")?.addEventListener("click", () => {
    persist();
    const data = read();
    const text = [
      "Project Continuum",
      todayLabel,
      "",
      "Remembering",
      data.remembering || "(blank)",
      "",
      "Living",
      data.living || "(blank)",
      "",
      "Becoming",
      data.becoming || "(blank)",
      "",
    ].join("\n");
    const blob = new Blob([text], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "continuum-" + new Date().toISOString().slice(0, 10) + ".txt";
    a.click();
    URL.revokeObjectURL(url);
    setStatus("Exported as a text file.");
  });

  journal.querySelector("[data-print]")?.addEventListener("click", () => {
    persist();
    window.print();
  });

  const focusables = () => {
    if (!dialog) return [];
    return Array.from(
      dialog.querySelectorAll("button, [href], input, textarea, select, [tabindex]:not([tabindex='-1'])")
    ).filter((el) => !el.hasAttribute("disabled") && el.offsetParent !== null);
  };

  const closeDialog = () => {
    if (!dialog) return;
    dialog.hidden = true;
    document.body.classList.remove("dialog-open");
    if (lastFocus) lastFocus.focus();
  };

  const openDialog = () => {
    if (!dialog) return;
    lastFocus = document.activeElement;
    dialog.hidden = false;
    document.body.classList.add("dialog-open");
    const first = dialog.querySelector("[data-confirm-no]") || focusables()[0];
    if (first) first.focus();
  };

  clearBtn?.addEventListener("click", openDialog);
  journal.querySelector("[data-confirm-no]")?.addEventListener("click", closeDialog);
  journal.querySelector("[data-confirm-yes]")?.addEventListener("click", () => {
    fields.remembering.value = "";
    fields.living.value = "";
    fields.becoming.value = "";
    try {
      localStorage.removeItem(KEY);
    } catch (err) {
      /* ignore */
    }
    closeDialog();
    fields.remembering.focus();
    setStatus("Cleared from this browser.", "warn");
  });

  if (dialog) {
    dialog.addEventListener("click", (event) => {
      if (event.target === dialog) closeDialog();
    });
    dialog.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        event.preventDefault();
        closeDialog();
        return;
      }
      if (event.key !== "Tab") return;
      const items = focusables();
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    });
  }
})();

/* Continuum audio Easter egg */
(function () {
  const root = document.querySelector("[data-continuum-audio]");
  if (!root) return;

  const btn = root.querySelector("[data-audio-toggle]");
  const audio = root.querySelector("[data-audio]");
  if (!btn || !audio) return;

  const iconPlay = btn.querySelector(".icon-play");
  const iconPause = btn.querySelector(".icon-pause");

  const setPlaying = (playing) => {
    btn.classList.toggle("is-playing", playing);
    btn.setAttribute("aria-pressed", String(playing));
    btn.setAttribute("aria-label", playing ? "Pause" : "Play");
    if (iconPlay) iconPlay.hidden = playing;
    if (iconPause) iconPause.hidden = !playing;
  };

  btn.addEventListener("click", () => {
    if (audio.paused) {
      audio.play().then(() => setPlaying(true)).catch(() => {
        /* autoplay policy or missing file — stay quiet */
        setPlaying(false);
      });
    } else {
      audio.pause();
      setPlaying(false);
    }
  });

  audio.addEventListener("ended", () => {
    setPlaying(false);
    audio.currentTime = 0;
  });

  audio.addEventListener("pause", () => {
    if (audio.ended) return;
    setPlaying(false);
  });

  audio.addEventListener("play", () => setPlaying(true));
})();
