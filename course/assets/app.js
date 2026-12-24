(function () {
  "use strict";

  const THEME_KEY = "ai_course_theme";
  const PROGRESS_KEY = "ai_course_progress";
  const TOTAL_STAGE0_MODULES = 4;

  function storageGet(key, fallback) {
    try {
      const val = window.localStorage.getItem(key);
      return val === null ? fallback : val;
    } catch (_) {
      return fallback;
    }
  }

  function storageSet(key, value) {
    try {
      window.localStorage.setItem(key, value);
    } catch (_) {
      // ignore storage errors on restricted file:// origins
    }
  }

  function loadProgress() {
    const raw = storageGet(PROGRESS_KEY, "{}");
    try {
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === "object" ? parsed : {};
    } catch (_) {
      return {};
    }
  }

  function saveProgress(obj) {
    storageSet(PROGRESS_KEY, JSON.stringify(obj));
  }

  /* ---------- Theme ---------- */
  function applyTheme(theme) {
    if (theme === "light") {
      document.documentElement.setAttribute("data-theme", "light");
    } else {
      document.documentElement.removeAttribute("data-theme");
    }
    document.querySelectorAll("[data-theme-toggle]").forEach((btn) => {
      btn.textContent = theme === "light" ? "Тёмная тема" : "Светлая тема";
    });
  }

  function initTheme() {
    const saved = storageGet(THEME_KEY, "dark");
    applyTheme(saved);
    document.querySelectorAll("[data-theme-toggle]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const next = document.documentElement.getAttribute("data-theme") === "light" ? "dark" : "light";
        storageSet(THEME_KEY, next);
        applyTheme(next);
      });
    });
  }

  /* ---------- Mobile sidebar ---------- */
  function initMobileMenu() {
    const sidebar = document.querySelector(".sidebar");
    const btn = document.querySelector("[data-menu-toggle]");
    if (!sidebar || !btn) return;
    btn.addEventListener("click", () => {
      sidebar.classList.toggle("open");
    });
    sidebar.querySelectorAll("a").forEach((a) => {
      a.addEventListener("click", () => sidebar.classList.remove("open"));
    });
  }

  /* ---------- Safe syntax highlighter ---------- */
  function escapeHtml(s) {
    return s
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  }

  const TOKEN_SPECS = {
    python: {
      regex: /(#[^\n]*|"""[\s\S]*?"""|'''[\s\S]*?'''|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|@[A-Za-z_][A-Za-z0-9_.]*|\b(?:async|await|def|class|return|import|from|as|if|elif|else|for|in|while|try|except|finally|with|raise|pass|yield|lambda|and|or|not|is|True|False|None)\b|\b(?:str|int|float|bool|dict|list|tuple|set|Path|BaseModel|Field|Literal|TypedDict|Protocol|Any|Exception|ValueError|RuntimeError|TimeoutError)\b|\b\d+(?:\.\d+)?\b)/g,
      classify(tok) {
        if (tok.startsWith("#")) return "tok-com";
        if (tok.startsWith('"') || tok.startsWith("'")) return "tok-str";
        if (tok.startsWith("@")) return "tok-dec";
        if (/^\d/.test(tok)) return "tok-num";
        if (/^(str|int|float|bool|dict|list|tuple|set|Path|BaseModel|Field|Literal|TypedDict|Protocol|Any|Exception|ValueError|RuntimeError|TimeoutError)$/.test(tok)) return "tok-type";
        return "tok-kw";
      }
    },
    javascript: {
      regex: /(\/\/[^\n]*|\/\*[\s\S]*?\*\/|`(?:\\.|[^`\\])*`|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|\b(?:async|await|function|const|let|var|return|import|from|export|type|interface|if|else|for|of|try|catch|finally|new|true|false|null|undefined|throw)\b|\b(?:Promise|string|number|boolean|Array|Record|Object|Error)\b|\b\d+(?:\.\d+)?\b)/g,
      classify(tok) {
        if (tok.startsWith("//") || tok.startsWith("/*")) return "tok-com";
        if (tok.startsWith('"') || tok.startsWith("'") || tok.startsWith("`")) return "tok-str";
        if (/^\d/.test(tok)) return "tok-num";
        if (/^(Promise|string|number|boolean|Array|Record|Object|Error)$/.test(tok)) return "tok-type";
        return "tok-kw";
      }
    },
    java: {
      regex: /(\/\/[^\n]*|\/\*[\s\S]*?\*\/|"(?:\\.|[^"\\])*"|@[A-Za-z_][A-Za-z0-9_]*|\b(?:public|private|protected|class|record|interface|static|final|void|return|import|new|var|try|catch|finally|throw|throws|if|else|for|true|false|null)\b|\b(?:String|Integer|List|Map|Optional|CompletableFuture|Executors|Duration|RuntimeException|Exception)\b|\b\d+(?:\.\d+)?\b)/g,
      classify(tok) {
        if (tok.startsWith("//") || tok.startsWith("/*")) return "tok-com";
        if (tok.startsWith('"')) return "tok-str";
        if (tok.startsWith("@")) return "tok-dec";
        if (/^\d/.test(tok)) return "tok-num";
        if (/^(String|Integer|List|Map|Optional|CompletableFuture|Executors|Duration|RuntimeException|Exception)$/.test(tok)) return "tok-type";
        return "tok-kw";
      }
    },
    bash: {
      regex: /(#[^\n]*|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|\b(?:uv|python|py|cd|mkdir|source|pip|mvn|gradle|npm|pnpm)\b|\s--?[A-Za-z0-9_-]+)/g,
      classify(tok) {
        if (tok.startsWith("#")) return "tok-com";
        if (tok.startsWith('"') || tok.startsWith("'")) return "tok-str";
        if (/^\s--?/.test(tok)) return "tok-num";
        return "tok-fn";
      }
    }
  };

  function highlightCode(el, lang) {
    const spec = TOKEN_SPECS[lang];
    if (!spec) return;
    const src = el.textContent || "";
    const regex = new RegExp(spec.regex.source, "g");
    let out = "";
    let last = 0;
    let m;
    while ((m = regex.exec(src)) !== null) {
      if (m.index > last) {
        out += escapeHtml(src.slice(last, m.index));
      }
      const tok = m[0];
      const cls = spec.classify(tok);
      out += `<span class="${cls}">${escapeHtml(tok)}</span>`;
      last = m.index + tok.length;
    }
    if (last < src.length) {
      out += escapeHtml(src.slice(last));
    }
    el.innerHTML = out;
  }

  function initCodeHighlighting() {
    document.querySelectorAll("pre code[data-lang]").forEach((el) => {
      highlightCode(el, el.getAttribute("data-lang"));
    });
  }

  /* ---------- Copy buttons ---------- */
  function fallbackCopy(text) {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.left = "-9999px";
    document.body.appendChild(ta);
    ta.select();
    let ok = false;
    try {
      ok = document.execCommand("copy");
    } catch (_) {
      ok = false;
    }
    document.body.removeChild(ta);
    return ok;
  }

  function initCopyButtons() {
    document.querySelectorAll(".code-card").forEach((card) => {
      const btn = card.querySelector(".copy-btn");
      const codeEl = card.querySelector("pre code");
      if (!btn || !codeEl) return;
      btn.addEventListener("click", async () => {
        const text = codeEl.textContent || "";
        let ok = false;
        if (navigator.clipboard && window.isSecureContext) {
          try {
            await navigator.clipboard.writeText(text);
            ok = true;
          } catch (_) {
            ok = fallbackCopy(text);
          }
        } else {
          ok = fallbackCopy(text);
        }
        if (ok) {
          const orig = btn.textContent;
          btn.textContent = "Скопировано!";
          btn.classList.add("copied");
          setTimeout(() => {
            btn.textContent = orig;
            btn.classList.remove("copied");
          }, 1500);
        }
      });
    });
  }

  /* ---------- Tabs ---------- */
  function activateTab(tabGroup, langKey) {
    tabGroup.querySelectorAll(".tab-btn").forEach((b) => {
      b.classList.toggle("active", b.getAttribute("data-tab") === langKey);
    });
    tabGroup.querySelectorAll(".tab-panel").forEach((p) => {
      p.classList.toggle("active", p.getAttribute("data-panel") === langKey);
    });
  }

  function initTabs() {
    document.querySelectorAll("[data-tabs]").forEach((group) => {
      const syncKey = group.getAttribute("data-sync");
      group.querySelectorAll(".tab-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          const target = btn.getAttribute("data-tab");
          if (syncKey) {
            document.querySelectorAll(`[data-tabs][data-sync="${syncKey}"]`).forEach((g) => {
              if (g.querySelector(`.tab-btn[data-tab="${target}"]`)) {
                activateTab(g, target);
              }
            });
          } else {
            activateTab(group, target);
          }
        });
      });
    });
  }

  /* ---------- Progress tracking ---------- */
  function renderProgress() {
    const progress = loadProgress();
    const doneIds = Object.keys(progress).filter((k) => progress[k] === true);
    const doneCount = doneIds.length;
    const pct = Math.min(100, Math.round((doneCount / TOTAL_STAGE0_MODULES) * 100));

    document.querySelectorAll("[data-progress-fill]").forEach((el) => {
      el.style.width = `${pct}%`;
    });
    document.querySelectorAll("[data-progress-text]").forEach((el) => {
      el.textContent = `${doneCount} / ${TOTAL_STAGE0_MODULES} (${pct}%)`;
    });
    document.querySelectorAll("[data-module-status]").forEach((el) => {
      const mod = el.getAttribute("data-module-status");
      if (progress[mod]) {
        el.textContent = "Пройдено";
        el.classList.remove("badge-accent");
        el.classList.add("badge-green");
      }
    });
    document.querySelectorAll("[data-sidebar-module]").forEach((el) => {
      const mod = el.getAttribute("data-sidebar-module");
      if (progress[mod]) {
        el.classList.add("done");
      } else {
        el.classList.remove("done");
      }
    });
    document.querySelectorAll("[data-complete-btn]").forEach((btn) => {
      const mod = btn.getAttribute("data-complete-btn");
      if (progress[mod]) {
        btn.textContent = "Модуль отмечен как пройденный";
        btn.classList.add("btn-green");
        btn.classList.remove("btn-primary");
      } else {
        btn.textContent = "Отметить модуль 0.1 как пройденный";
        btn.classList.remove("btn-green");
        btn.classList.add("btn-primary");
      }
    });
  }

  function initProgress() {
    renderProgress();
    document.querySelectorAll("[data-complete-btn]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const mod = btn.getAttribute("data-complete-btn");
        const progress = loadProgress();
        progress[mod] = !progress[mod];
        saveProgress(progress);
        renderProgress();
      });
    });
  }

  /* ---------- Interactive Quiz ---------- */
  function initQuiz() {
    const quizRoot = document.querySelector("[data-quiz]");
    if (!quizRoot) return;
    const questions = Array.from(quizRoot.querySelectorAll(".quiz-q"));
    const scoreEl = quizRoot.querySelector("[data-quiz-score]");
    const resetBtn = quizRoot.querySelector("[data-quiz-reset]");
    const state = new Map();

    function updateScore() {
      let correct = 0;
      state.forEach((v) => {
        if (v) correct += 1;
      });
      if (scoreEl) {
        scoreEl.textContent = `Верно: ${correct} из ${questions.length} (отвечено: ${state.size})`;
      }
    }

    questions.forEach((q, idx) => {
      const correctIdx = Number(q.getAttribute("data-answer"));
      const explainOk = q.getAttribute("data-explain-ok") || "";
      const explainErr = q.getAttribute("data-explain-err") || "";
      const feedback = q.querySelector(".quiz-feedback");
      const opts = Array.from(q.querySelectorAll(".quiz-opt"));

      opts.forEach((opt, optIdx) => {
        opt.addEventListener("click", () => {
          if (state.has(idx)) return;
          const isOk = optIdx === correctIdx;
          state.set(idx, isOk);
          opts.forEach((o, i) => {
            o.disabled = true;
            if (i === correctIdx) {
              o.classList.add(isOk ? "correct" : "reveal-correct");
            }
          });
          if (!isOk) opt.classList.add("wrong");
          if (feedback) {
            feedback.textContent = isOk ? explainOk : explainErr;
            feedback.classList.add("show", isOk ? "ok" : "err");
          }
          updateScore();
        });
      });
    });

    if (resetBtn) {
      resetBtn.addEventListener("click", () => {
        state.clear();
        questions.forEach((q) => {
          q.querySelectorAll(".quiz-opt").forEach((o) => {
            o.disabled = false;
            o.classList.remove("correct", "wrong", "reveal-correct");
          });
          const fb = q.querySelector(".quiz-feedback");
          if (fb) {
            fb.textContent = "";
            fb.classList.remove("show", "ok", "err");
          }
        });
        updateScore();
      });
    }

    updateScore();
  }

  /* ---------- Interactive Asyncio Simulator ---------- */
  function initAsyncioSim() {
    const sim = document.getElementById("asyncio-sim");
    if (!sim) return;

    const btnSeq = sim.querySelector('[data-sim-mode="seq"]');
    const btnPar = sim.querySelector('[data-sim-mode="par"]');
    const btnBlk = sim.querySelector('[data-sim-mode="blk"]');
    const btnReset = sim.querySelector('[data-sim-mode="reset"]');
    const buttons = [btnSeq, btnPar, btnBlk];

    const timeEl = sim.querySelector("[data-sim-time]");
    const loopStateEl = sim.querySelector("[data-sim-loop-state]");
    const modeEl = sim.querySelector("[data-sim-mode-label]");
    const logEl = sim.querySelector("[data-sim-log]");

    const tasks = [
      { id: "docs", name: "fetch_docs()", dur: 900, bar: sim.querySelector('[data-bar="docs"]'), status: sim.querySelector('[data-status="docs"]') },
      { id: "db", name: "query_db()", dur: 700, bar: sim.querySelector('[data-bar="db"]'), status: sim.querySelector('[data-status="db"]') },
      { id: "tickets", name: "search_tickets()", dur: 1100, bar: sim.querySelector('[data-bar="tickets"]'), status: sim.querySelector('[data-status="tickets"]') }
    ];
    const totalScaleMs = 2800;
    let rafId = null;
    let running = false;

    function logLine(text, cls) {
      const div = document.createElement("div");
      div.className = "sim-log-line" + (cls ? ` ${cls}` : "");
      div.textContent = text;
      logEl.appendChild(div);
      logEl.scrollTop = logEl.scrollHeight;
    }

    function resetSim() {
      if (rafId) cancelAnimationFrame(rafId);
      rafId = null;
      running = false;
      buttons.forEach((b) => { if (b) b.disabled = false; });
      tasks.forEach((t) => {
        t.bar.style.left = "0%";
        t.bar.style.width = "0%";
        t.bar.classList.remove("sim-bar-loop");
        t.status.textContent = "ожидание";
      });
      timeEl.textContent = "0.00 с";
      loopStateEl.textContent = "свободен";
      modeEl.textContent = "не выбран";
      logEl.innerHTML = "";
      logLine("Нажмите один из режимов выше, чтобы увидеть работу Event Loop.", "sim-log-info");
    }

    function finishSim(totalMs, label, summary, cls) {
      running = false;
      buttons.forEach((b) => { if (b) b.disabled = false; });
      timeEl.textContent = `${(totalMs / 1000).toFixed(2)} с`;
      loopStateEl.textContent = label;
      logLine(summary, cls);
    }

    function runMode(mode) {
      if (running) return;
      resetSim();
      logEl.innerHTML = "";
      running = true;
      buttons.forEach((b) => { if (b) b.disabled = true; });

      const t0 = performance.now();
      const fired = new Set();
      function once(key, fn) {
        if (!fired.has(key)) {
          fired.add(key);
          fn();
        }
      }

      if (mode === "seq") {
        modeEl.textContent = "Последовательно";
        const schedule = [
          { task: tasks[0], start: 0, end: 900 },
          { task: tasks[1], start: 900, end: 1600 },
          { task: tasks[2], start: 1600, end: 2700 }
        ];
        logLine("[0.00s] старт: await по очереди (каждый инструмент ждёт предыдущий)", "sim-log-info");

        const tick = (now) => {
          const e = now - t0;
          timeEl.textContent = `${(Math.min(e, 2700) / 1000).toFixed(2)} с`;
          loopStateEl.textContent = "ждёт I/O";
          schedule.forEach((s) => {
            if (e >= s.start) {
              once(`s_${s.task.id}`, () => logLine(`[${(s.start / 1000).toFixed(2)}s] -> старт ${s.task.name}`));
              const prog = Math.min(1, (e - s.start) / (s.end - s.start));
              s.task.bar.style.left = `${(s.start / totalScaleMs) * 100}%`;
              s.task.bar.style.width = `${((s.end - s.start) * prog / totalScaleMs) * 100}%`;
              s.task.status.textContent = prog < 1 ? `${Math.round(prog * 100)}%` : `${(s.task.dur / 1000).toFixed(1)} с`;
            }
            if (e >= s.end) {
              once(`e_${s.task.id}`, () => logLine(`[${(s.end / 1000).toFixed(2)}s] <- готов ${s.task.name}`, "sim-log-ok"));
            }
          });
          if (e < 2700) {
            rafId = requestAnimationFrame(tick);
          } else {
            finishSim(2700, "завершён", "[2.70s] ИТОГ: 2.70 с (сумма всех задержек 0.9 + 0.7 + 1.1).", "sim-log-info");
          }
        };
        rafId = requestAnimationFrame(tick);
      } else if (mode === "par") {
        modeEl.textContent = "TaskGroup (параллельно)";
        logLine("[0.00s] старт asyncio.TaskGroup(): запускаем все 3 корутины разом", "sim-log-info");

        const tick = (now) => {
          const e = now - t0;
          timeEl.textContent = `${(Math.min(e, 1100) / 1000).toFixed(2)} с`;
          loopStateEl.textContent = "переключает задачи";
          tasks.forEach((t) => {
            once(`s_${t.id}`, () => logLine(`[0.00s] -> отправлен I/O ${t.name}`));
            const prog = Math.min(1, e / t.dur);
            t.bar.style.left = "0%";
            t.bar.style.width = `${(t.dur * prog / totalScaleMs) * 100}%`;
            t.status.textContent = prog < 1 ? `${Math.round(prog * 100)}%` : `${(t.dur / 1000).toFixed(1)} с`;
            if (e >= t.dur) {
              once(`e_${t.id}`, () => logLine(`[${(t.dur / 1000).toFixed(2)}s] <- готов ${t.name}`, "sim-log-ok"));
            }
          });
          if (e < 1100) {
            rafId = requestAnimationFrame(tick);
          } else {
            finishSim(1100, "завершён", "[1.10s] ИТОГ: 1.10 с (время самого долгого вызова, ускорение ~2.45x!).", "sim-log-ok");
          }
        };
        rafId = requestAnimationFrame(tick);
      } else if (mode === "blk") {
        modeEl.textContent = "Блокирующий time.sleep()";
        logLine("[0.00s] ВНИМАНИЕ: внутри fetch_docs() вызван time.sleep(0.9) вместо await asyncio.sleep(0.9)!", "sim-log-warn");

        const tick = (now) => {
          const e = now - t0;
          timeEl.textContent = `${(Math.min(e, 2000) / 1000).toFixed(2)} с`;

          if (e < 900) {
            loopStateEl.textContent = "ЗАБЛОКИРОВАН";
            const prog = e / 900;
            tasks[0].bar.classList.add("sim-bar-loop");
            tasks[0].bar.style.left = "0%";
            tasks[0].bar.style.width = `${(900 * prog / totalScaleMs) * 100}%`;
            tasks[0].status.textContent = "БЛОК!";
            tasks[1].status.textContent = "заморожен";
            tasks[2].status.textContent = "заморожен";
            once("freeze", () => logLine("[0.05s] Event Loop стоит колом: query_db() и search_tickets() даже не начались.", "sim-log-warn"));
          } else {
            once("unfreeze", () => {
              tasks[0].bar.classList.remove("sim-bar-loop");
              tasks[0].bar.style.width = `${(900 / totalScaleMs) * 100}%`;
              tasks[0].status.textContent = "0.9 с";
              logLine("[0.90s] fetch_docs() отпустил поток -> теперь Event Loop запускает остальные задачи.", "sim-log-info");
            });
            loopStateEl.textContent = "переключает задачи";
            [tasks[1], tasks[2]].forEach((t) => {
              const prog = Math.min(1, (e - 900) / t.dur);
              t.bar.style.left = `${(900 / totalScaleMs) * 100}%`;
              t.bar.style.width = `${(t.dur * prog / totalScaleMs) * 100}%`;
              t.status.textContent = prog < 1 ? `${Math.round(prog * 100)}%` : `${(t.dur / 1000).toFixed(1)} с`;
              if (e >= 900 + t.dur) {
                once(`e_${t.id}`, () => logLine(`[${((900 + t.dur) / 1000).toFixed(2)}s] <- готов ${t.name}`, "sim-log-ok"));
              }
            });
          }

          if (e < 2000) {
            rafId = requestAnimationFrame(tick);
          } else {
            finishSim(2000, "завершён", "[2.00s] ИТОГ: потеряно +0.90 с впустую! Для блокирующего кода используйте await asyncio.to_thread(...).", "sim-log-warn");
          }
        };
        rafId = requestAnimationFrame(tick);
      }
    }

    if (btnSeq) btnSeq.addEventListener("click", () => runMode("seq"));
    if (btnPar) btnPar.addEventListener("click", () => runMode("par"));
    if (btnBlk) btnBlk.addEventListener("click", () => runMode("blk"));
    if (btnReset) btnReset.addEventListener("click", resetSim);
    resetSim();
  }

  document.addEventListener("DOMContentLoaded", () => {
    initTheme();
    initMobileMenu();
    initCodeHighlighting();
    initCopyButtons();
    initTabs();
    initProgress();
    initQuiz();
    initAsyncioSim();
  });
})();
