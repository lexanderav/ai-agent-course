# Персональная программа изучения разработки AI-агентов

> **Цель программы:** научиться проектировать, разрабатывать, тестировать и выводить в продакшен надёжных, безопасных и предсказуемых AI-агентов, не привязываясь слепо к одному фреймворку.
>
> **Ориентировочный срок:** 10–14 недель (6 этапов, каждый завершается практическим проектом).
> **Основной язык обучения:** Python (современный стиль: `asyncio`, типизация, `pydantic`, `httpx`), с параллелями на **TypeScript** и **Java (`Spring AI` / `LangChain4j`)**.

---

## Карта инструментов и фреймворков

### Low-code / автоматизация
- **n8n** — силён для быстрой бизнес-автоматизации и прототипирования (сотни коннекторов к Slack, Jira, CRM, БД), а также как «клей» верхнего уровня, вызывающий кодовых агентов по HTTP/webhook. Плохо подходит для сложной логики, Git-ревью и автоматических `evals`.
- **Dify** — open-source платформа специально под LLM/RAG/агентов (базы знаний, промпты, базовые evals, API).
- **Langflow / Flowise** — визуальные конструкторы для быстрого прототипирования цепочек и RAG.
- **Temporal** — движок надёжного выполнения (durable execution) в коде для долгих продакшен-воркфлоу.

### Фреймворки в коде
- **Графы состояний (промышленный стандарт):**
  - `LangGraph` *(Python, JS/TS)* — конечный автомат / граф состояний, циклы, чекпоинты, Human-in-the-Loop.
  - `LlamaIndex Workflows` *(Python, TS)* — event-driven воркфлоу, сильны в сложном RAG.
- **Лёгкие и типобезопасные:**
  - `PydanticAI` *(Python)* — строгая типизация, DI, удобное тестирование.
  - `OpenAI Agents SDK` *(Python, TS)* — агенты, handoffs, guardrails, трейсинг.
  - `Vercel AI SDK` *(TypeScript)* — стандарт для стриминга и UI в JS/TS.
- **Мультиагентные:**
  - `CrewAI` *(Python)* — быстрые прототипы команд агентов с ролями.
  - `AutoGen / AG2` *(Python)* — групповые диалоги и песочницы.
- **Java-экосистема:**
  - `Spring AI` — нативная интеграция LLM, Tool Calling, RAG и MCP в Spring Boot.
  - `LangChain4j` — зрелый Java-фреймворк с декларативными `@Tool` и `@SystemMessage`.
- **Экосистема вокруг агентов:**
  - `MCP SDK` *(Python, TS, Java)* — единый протокол подключения инструментов.
  - `Langfuse` / `Arize Phoenix` / `LangSmith` — трейсинг (observability) и evals.

---

## Этап 0. База и пререквизиты

- **Python:** функции, классы, `asyncio`, работа с файлами и сетью, виртуальные окружения (`venv` / `uv`), типы (`typing`).
- **Веб и API:** HTTP, REST, JSON / JSON Schema, SSE (Server-Sent Events) для стриминга.
- **Базовая математика для RAG:** векторы, скалярное произведение, косинусное сходство.
- **Базы данных:** SQL (PostgreSQL), индексы.

---

## Этап 1. Анатомия LLM и детерминированный слой (Недели 1–2)

### Теория
- Stateless-природа LLM: `(system_prompt + history + tools_schema) → ответ`.
- Агент как цикл `while` / `for` вокруг вызовов модели.
- Параметры генерации: токены, контекстное окно, `temperature`, `top_p`, prompt caching.
- **Structured Outputs:** принудительный вывод строго по JSON Schema.
- **Tool Calling (Function Calling):** жизненный цикл вызова инструментов.
- Защита цикла: `max_steps`, таймауты, ретраи (exponential backoff), возврат ошибок инструмента модели в виде JSON вместо падения процесса.

### Практический проект №1 (чистый Python, без фреймворков)
Написать CLI-агента на стандартной библиотеке Python (`urllib.request` + `json`, без внешних зависимостей) с 3 инструментами внутри изолированной папки `./sandbox`:
1. `list_files(dir)` — список файлов в песочнице.
2. `read_file(path)` — чтение файла (с лимитом символов).
3. `search_text(dir, query)` — поиск подстроки по файлам песочницы.

---

## Этап 2. Паттерны агентов и управление состоянием (Недели 3–4)

### Теория
- **Workflow vs Agent:** когда нужен детерминированный граф шагов, а когда цикл ReAct (`Reason -> Act -> Observe`).
- Паттерны проектирования:
  - *Routing* (маршрутизация);
  - *Orchestrator-Workers* (декомпозиция и параллелизм);
  - *Evaluator-Optimizer* (генерация → критика → исправление);
  - *Planning & Reflection*.
- **State & Persistence:** сохранение состояния (чекпоинты в БД), возобновление после паузы.
- **Human-in-the-Loop (HITL):** остановка перед опасным действием и ожидание подтверждения человека.
- Осознанное знакомство с `LangGraph` и `PydanticAI` (и сопоставление с `Spring AI` / `LangChain4j`).

### Практический проект №2
Агент-исследователь / триажер задач: строит план, параллельно собирает данные, сохраняет состояние в БД и останавливается для подтверждения человеком перед изменением данных.

---

## Этап 3. Память и контекст: Agentic RAG (Недели 5–6)

### Теория
- **Контекст-инжиниринг:** бюджет токенов, суммаризация истории, скользящее окно.
- Типы памяти: краткосрочная (сессия), эпизодическая (прошлый опыт), семантическая (база знаний).
- **Продвинутый RAG:**
  - стратегии чанкинга и метаданные;
  - гибридный поиск: векторный (embeddings) + полнотекстовый (BM25) + Reranking;
  - *Query rewriting* и агентный выбор стратегии поиска.
- Векторные хранилища: `pgvector` (PostgreSQL), `Qdrant`.

### Практический проект №3
Подключить к агенту базу знаний с гибридным поиском (`pgvector` + полнотекстовый поиск), чтобы агент сам решал, когда идти в поиск, и переформулировал запрос при неудаче.

---

## Этап 4. Стандарты интеграций: MCP, песочницы и безопасность (Недели 7–8)

### Теория
- **Model Context Protocol (MCP):** архитектура (Client, Server, Tools, Resources, Prompts).
- **Sandboxing:** безопасный запуск кода, сгенерированного агентом (Docker / изолированные контейнеры, лимиты CPU/RAM/сети).
- **Безопасность агентов (OWASP for LLM):**
  - прямой и косвенный *Prompt Injection*;
  - принцип наименьших привилегий (least privilege) для инструментов;
  - разделение read-only и write-операций;
  - санитизация данных и защита секретов.

### Практический проект №4
Написать собственный MCP-сервер (например, для работы с БД или Git-репозиторием с разделением прав `read` / `write`) и подключить к нему агента.

---

## Этап 5. Evals и Observability (Недели 9–11)

### Теория
- **Observability (Трейсинг):** логирование шагов, промптов, вызовов инструментов, задержек и стоимости (OpenTelemetry / Langfuse / Arize Phoenix).
- **Evals (Оценка качества):**
  - сбор *golden dataset* (эталонных кейсов и edge-cases);
  - детерминированные проверки (валидность JSON, выбор нужного инструмента, проверка инвариантов);
  - **LLM-as-a-Judge** (калибровка судьи, борьба со смещениями);
  - оценка траектории (оптимальность шагов, а не только финальный ответ).
- **Оптимизация:** роутинг между быстрыми/дешёвыми и мощными моделями, кэширование, снижение числа шагов.

### Практический проект №5
Подключить к агенту трейсинг и набор из 20–30 автоматических eval-тестов в CI для отлова регрессий при изменении промптов или моделей.

---

## Этап 6. Мультиагентные системы и Production Architecture (Недели 12–14)

### Теория
- Критерии применимости мультиагентности (изоляция контекста, разные права доступа, специализация моделей).
- Паттерны координации: *Supervisor*, *Handoffs (Swarm)*, *Fan-out / Fan-in*.
- Асинхронная архитектура: очереди задач, фоновые воркеры, идемпотентность, Dead-Letter Queues.
- Версионирование промптов и A/B-тестирование в продакшене.

### Финальный проект
End-to-end система: мультиагентный ассистент (например, для поддержки или DevOps/инженерии) с очередью задач, MCP-инструментами, Human-in-the-Loop, трейсингом и набором автоматических evals.

---

## Приложение: Стартовый шаблон для Урока 1 (чистый Python)

```python
import json
import os
import urllib.error
import urllib.request
from pathlib import Path

SANDBOX_DIR = Path("./sandbox").resolve()
SANDBOX_DIR.mkdir(exist_ok=True)

API_KEY = os.environ["LLM_API_KEY"]
BASE_URL = os.environ["LLM_BASE_URL"].rstrip("/")
MODEL = os.environ.get("LLM_MODEL", "gpt-4o-mini")


def safe_path(rel: str) -> Path:
    target = (SANDBOX_DIR / rel).resolve()
    if target != SANDBOX_DIR and SANDBOX_DIR not in target.parents:
        raise ValueError("Доступ за пределы песочницы запрещён")
    return target


def list_files(args: dict) -> dict:
    rel = args.get("dir", ".")
    if not isinstance(rel, str):
        return {"error": "Параметр dir должен быть строкой"}
    p = safe_path(rel)
    if not p.is_dir():
        return {"error": f"Папка не найдена: {rel}"}
    return {"files": [str(x.relative_to(SANDBOX_DIR)) for x in p.rglob("*") if x.is_file()]}


def read_file(args: dict) -> dict:
    rel = args.get("path")
    if not isinstance(rel, str) or not rel:
        return {"error": "Параметр path обязателен и должен быть строкой"}
    p = safe_path(rel)
    if not p.is_file():
        return {"error": f"Файл не найден: {rel}"}
    return {"content": p.read_text(encoding="utf-8", errors="replace")[:4000]}


TOOLS = [
    {
        "type": "function",
        "function": {
            "name": "list_files",
            "description": "Показывает список файлов в указанной папке песочницы",
            "parameters": {
                "type": "object",
                "properties": {
                    "dir": {"type": "string", "description": "Относительный путь внутри песочницы"}
                },
            },
        },
    },
    {
        "type": "function",
        "function": {
            "name": "read_file",
            "description": "Читает текстовый файл (первые 4000 символов)",
            "parameters": {
                "type": "object",
                "properties": {
                    "path": {"type": "string", "description": "Относительный путь к файлу"}
                },
                "required": ["path"],
            },
        },
    },
]


def call_llm(messages: list[dict]) -> dict:
    payload = json.dumps({"model": MODEL, "messages": messages, "tools": TOOLS}).encode("utf-8")
    req = urllib.request.Request(
        f"{BASE_URL}/chat/completions",
        data=payload,
        headers={
            "Content-Type": "application/json",
            "Authorization": f"Bearer {API_KEY}",
        },
        method="POST",
    )
    try:
        with urllib.request.urlopen(req, timeout=60) as resp:
            return json.loads(resp.read().decode("utf-8"))
    except urllib.error.HTTPError as e:
        raise RuntimeError(f"HTTP {e.code}: {e.read().decode('utf-8', errors='replace')}") from e


def run_tool(name: str, raw_args: str) -> dict:
    try:
        args = json.loads(raw_args) if raw_args else {}
        if not isinstance(args, dict):
            return {"error": "Аргументы должны быть JSON-объектом"}
        if name == "list_files":
            return list_files(args)
        if name == "read_file":
            return read_file(args)
        return {"error": f"Неизвестный инструмент: {name}"}
    except Exception as exc:
        return {"error": str(exc)}


def run_agent(question: str, max_steps: int = 8) -> str:
    messages = [
        {"role": "system", "content": "Ты помощник по коду. Проверяй файлы инструментами, не выдумывай содержимое."},
        {"role": "user", "content": question},
    ]

    for step in range(max_steps):
        data = call_llm(messages)
        msg = data["choices"][0]["message"]
        messages.append(msg)

        tool_calls = msg.get("tool_calls") or []
        if not tool_calls:
            return msg.get("content") or ""

        for call in tool_calls:
            fn = call["function"]
            print(f"[step {step + 1}] -> {fn['name']}({fn['arguments']})")
            result = run_tool(fn["name"], fn["arguments"])
            messages.append({
                "role": "tool",
                "tool_call_id": call["id"],
                "content": json.dumps(result, ensure_ascii=False),
            })

    return "Достигнут лимит шагов без финального ответа."
```
