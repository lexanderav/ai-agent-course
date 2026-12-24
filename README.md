# AI Agent Course — курс по разработке AI-агентов для продакшена

Личный интерактивный курс по проектированию и разработке надёжных, тестируемых и безопасных AI-агентов на современном **Python (3.12 + `uv`)** с параллелями на **Java** (`Spring AI` / `LangChain4j`) и **JavaScript / TypeScript**.

Фокус программы — не на «обёртках вокруг промптов», а на системной инженерии вокруг LLM:
- управление состоянием (state management), чекпоинты и Human-in-the-Loop;
- безопасность (least privilege, песочницы, защита от prompt injection);
- observability и трейсинг (шаги, токены, задержки, причины сбоев);
- автоматические evals и регрессионное тестирование.

---

## Быстрый старт (локальный HTML-курс)

Курс оформлен как автономный локальный мини-сайт (HTML/CSS/JS без сборщиков и внешних зависимостей) с тёмной/светлой темой, интерактивными симуляторами, квизами и сохранением прогресса в `localStorage`.

**Вариант 1 — через скрипт PowerShell (рекомендуется на Windows):**
```powershell
.\serve_course.ps1
```
*(или `.\serve_course.ps1 -OpenBrowser`, чтобы сразу открыть Модуль 0.1 в браузере)*

**Вариант 2 — напрямую через Python:**
```powershell
python -m http.server 8765 --directory course
```
После запуска откройте в браузере `http://localhost:8765/` (или напрямую откройте файл `course/index.html`).

---

## Текущий прогресс: Этап 0 — Модуль 0.1

- [Карта курса](course/index.html)
- [Модуль 0.1: Современный Python для AI-агентов](course/stage-0/01-python-modern.html) — основной урок с интерактивным симулятором Event Loop, сравнениями `Python / Java / JS` и блиц-квизом.
- Подробные конспекты к Модулю 0.1:
  1. [Окружения, `pyproject.toml`, `uv` и скрипты PEP 723](course/stage-0/01-deep-dive/uv-and-envs.html)
  2. [Типизация Python (`PEP 585 / 604`), `dataclass` и `Pydantic v2`](course/stage-0/01-deep-dive/typing-and-pydantic.html)
  3. [Корутины, Event Loop и `asyncio` с самого начала](course/stage-0/01-deep-dive/asyncio-deep-dive.html)
  4. [Контекстные менеджеры (`with`), `pathlib` и `httpx`](course/stage-0/01-deep-dive/pathlib-and-httpx.html)
- Практика с самопроверкой (чистая стандартная библиотека Python 3.12): [`stage-0-practice/01_python_modern_practice.py`](stage-0-practice/01_python_modern_practice.py)
  ```powershell
  python stage-0-practice/01_python_modern_practice.py
  ```

---

## Структура репозитория

```text
ai-agent-course/
├── course/                          # Локальный интерактивный HTML-курс
│   ├── index.html                   # Главная страница и карта этапов 0–6
│   ├── assets/                      # Общие стили (style.css) и логика (app.js)
│   └── stage-0/
│       ├── 01-python-modern.html    # Модуль 0.1: Современный Python
│       └── 01-deep-dive/            # 4 подробных конспекта к Модулю 0.1
├── stage-0-practice/                # Практические скрипты с самопроверкой
│   └── 01_python_modern_practice.py
├── AI_AGENTS_LEARNING_PLAN.md       # Полная программа обучения (10–14 недель)
├── AI_AGENTS_HANDOFF.md             # Контекст, стек и стартовый шаблон Этапа 1
├── PROGRESS.md                      # Чеклист прогресса по этапам
├── serve_course.ps1                 # Запуск локального HTTP-сервера для курса
└── .gitignore                       # Исключения Git (включая .venv, .env*, py-project/)
```

---

## Программа обучения (Этапы 0–6)

Подробное описание программы — в [AI_AGENTS_LEARNING_PLAN.md](AI_AGENTS_LEARNING_PLAN.md), текущий статус — в [PROGRESS.md](PROGRESS.md).

- **Этап 0. База и пререквизиты:** современный Python, HTTP/JSON Schema/SSE, математика для RAG, индексы PostgreSQL.
- **Этап 1. Анатомия LLM и детерминированный слой:** stateless LLM, цикл `while`, Structured Outputs, Tool Calling, ретраи.
- **Этап 2. Паттерны агентов и состояние:** Workflow vs Agent, Routing, Orchestrator-Workers, Evaluator-Optimizer, чекпоинты, HITL, `LangGraph` / `PydanticAI`.
- **Этап 3. Память и Agentic RAG:** бюджет контекста, типы памяти, чанкинг, гибридный поиск (`pgvector` + BM25 + reranking), query rewriting.
- **Этап 4. MCP, песочницы и безопасность:** Model Context Protocol, Docker-песочницы, OWASP for LLM, защита от prompt injection.
- **Этап 5. Evals и Observability:** OpenTelemetry / Langfuse, golden dataset, детерминированные метрики, LLM-as-a-Judge, регрессии в CI.
- **Этап 6. Мультиагентные системы и Production:** Supervisor, Handoffs, Fan-out/Fan-in, очереди, идемпотентность, A/B-тестирование промптов.

---

## Требования и безопасность

- **Требования:** Python 3.12+ и `uv` (для локального HTML-курса и практики Модуля 0.1 внешние пакеты не требуются).
- **Безопасность:** файлы `.env`, `.env.*`, виртуальные окружения (`.venv/`, `venv/`) и локальная папка черновиков `py-project/` добавлены в [`.gitignore`](.gitignore), чтобы случайно не отправить в репозиторий API-ключи (например, `LLM_API_KEY`) и лишние зависимости.
