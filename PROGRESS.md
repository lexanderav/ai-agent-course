# Прогресс по курсу AI-агентов

- **Среда:** Python `3.12.4`, `uv 0.11.32`
- **Локальный HTML-курс:** `course/index.html` (запуск сервера: `.\serve_course.ps1` → `http://localhost:8765`)

## Этап 0. База и пререквизиты
- [ ] **0.1 Современный Python для AI-агентов** *(в процессе)* — [`course/stage-0/01-python-modern.html`](course/stage-0/01-python-modern.html) | практика: [`stage-0-practice/01_python_modern_practice.py`](stage-0-practice/01_python_modern_practice.py)
- [ ] **0.2 Веб и API: HTTP, JSON Schema, SSE** *(запланирован)*
- [ ] **0.3 Базовая математика для RAG** *(запланирован)*
- [ ] **0.4 PostgreSQL и индексы** *(запланирован)*

## Этап 1. Анатомия LLM и детерминированный слой
- [ ] Урок 1: Stateless LLM, цикл агента, Tool Calling (практика `search_text` в `./sandbox`)
- [ ] Урок 2: Structured Outputs и Workflow vs Agent

## Этап 2. Паттерны агентов и состояние
- [ ] Routing, Orchestrator-Workers, Evaluator-Optimizer, Persistence, HITL, `LangGraph` / `PydanticAI`

## Этап 3. Память и Agentic RAG
- [ ] Бюджет контекста, гибридный поиск (`pgvector` + BM25 + reranking), query rewriting

## Этап 4. MCP, песочницы и безопасность
- [ ] Собственный MCP-сервер, Docker-песочницы, защита от prompt injection

## Этап 5. Evals и Observability
- [ ] OpenTelemetry / Langfuse, golden dataset, LLM-as-a-Judge, CI evals

## Этап 6. Мультиагентные системы и Production
- [ ] Supervisor, Handoffs, Fan-out/Fan-in, очереди, идемпотентность, финальный проект
