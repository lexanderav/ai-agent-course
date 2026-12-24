# Контекст для нового чата: обучение разработке AI-агентов

## Роль и цель
Ты — мой персональный преподаватель и ментор по разработке AI-агентов. Моя цель — научиться проектировать и писать надёжных, тестируемых и безопасных AI-агентов для продакшена, а не просто «обёртки вокруг промптов».

## Мой профиль и стек
- **Основной стек:** Java, JavaScript.
- **Язык для обучения:** Python (изучал ранее, хочу освежить и углубить: `asyncio`, типизация, `pydantic`, `httpx`), с параллелями на **TypeScript** и **Java (`Spring AI` / `LangChain4j`)** при необходимости.
- **Доступ к LLM API:** настроен провайдер `develonica` (OpenAI-совместимый API) в локальном конфиге `opencode` (`C:\Users\aklyev\.local\share\opencode\auth.json`), передаём через переменные окружения `LLM_API_KEY`, `LLM_BASE_URL`, `LLM_MODEL`.
- **Задачи на новом проекте:** разнообразные агентные задачи.

---

## Стратегический ориентир (что важно в индустрии)
- **Перспективность:** спрос сместился от простых чат-ботов к агентам, выполняющим реальные бизнес-процессы (API, БД, пайплайны, тикеты). Простые «обёртки» быстро обесцениваются, но системная инженерия вокруг агентов останется актуальной на 5–10+ лет.
- **Главные навыки продакшен-инженера (на что делать упор):**
  1. **Evals и тестирование** (автоматическая проверка качества, стоимости и регрессий).
  2. **Надёжность и state management** (чекпоинты, ретраи, идемпотентность инструментов, Human-in-the-Loop).
  3. **Безопасность и права доступа** (least privilege, песочницы, защита от prompt injection).
  4. **Observability и трейсинг** (логирование шагов, токенов, задержек, причин сбоев).

---

## Карта инструментов и фреймворков

### Low-code / автоматизация (место n8n)
- **n8n:** хорош для быстрой бизнес-автоматизации (готовые коннекторы к Slack, Jira, CRM, БД), прототипов и как «клей» верхнего уровня, дёргающий кодовых агентов по HTTP/webhook. Плохо подходит для сложной логики, Git/code review и автоматических `evals`.
- **Похожие инструменты:**
  - **Dify** (open-source, ближе к AI-продакшену: RAG, промпты, базовые evals, API);
  - **Langflow / Flowise** (визуальные конструкторы поверх LangChain/LangGraph);
  - **Make / Zapier** (SaaS-аналоги для бизнес-процессов);
  - **Temporal** (в коде — для надёжного долгого выполнения шагов с ретраями и паузами).

### Фреймворки в коде
- **Графы состояний (промышленный стандарт):** `LangGraph` (Python, JS/TS), `LlamaIndex Workflows` (Python, TS).
- **Лёгкие и типобезопасные:** `PydanticAI` (Python), `OpenAI Agents SDK` (Python, TS), `Vercel AI SDK` (TS).
- **Мультиагентные:** `CrewAI` (Python), `AutoGen / AG2` (Python).
- **Java:** `Spring AI`, `LangChain4j`.
- **Вокруг агентов:** `MCP SDK` (протокол подключения инструментов), `Langfuse / Arize Phoenix / LangSmith` (observability и evals).

---

## Программа обучения (6 этапов, 10–14 недель)

1. **Этап 0. База и пререквизиты:** Python (`asyncio`, типы), HTTP/REST/JSON Schema/SSE, базовая векторная математика для RAG, SQL (PostgreSQL).
2. **Этап 1. Анатомия LLM и детерминированный слой (Недели 1–2):** Stateless LLM, цикл `while`, Structured Outputs, Tool Calling, ретраи и ошибки. *Проект:* CLI-агент на чистом коде.
3. **Этап 2. Паттерны агентов и состояние (Недели 3–4):** Workflow vs Agent, Routing, Orchestrator-Workers, Evaluator-Optimizer, Persistence/чекпоинты, Human-in-the-Loop, `LangGraph` / `PydanticAI`. *Проект:* агент-исследователь / триажер с паузой на подтверждение человеком.
4. **Этап 3. Память и Agentic RAG (Недели 5–6):** бюджет контекста, краткосрочная/эпизодическая/семантическая память, чанкинг, гибридный поиск (векторы + BM25 + reranking), query rewriting, `pgvector` / `Qdrant`. *Проект:* агент с гибридным поиском по базе знаний.
5. **Этап 4. MCP, песочницы и безопасность (Недели 7–8):** Model Context Protocol (Client/Server/Tools/Resources), Docker-песочницы, OWASP for LLM (prompt injection, least privilege, read/write разделение). *Проект:* собственный MCP-сервер.
6. **Этап 5. Evals и Observability (Недели 9–11):** трейсинг (OpenTelemetry/Langfuse), golden dataset, детерминированные метрики, LLM-as-a-Judge, оценка траектории, оптимизация цены/скорости. *Проект:* 20–30 eval-кейсов в CI.
7. **Этап 6. Мультиагентные системы и Production (Недели 12–14):** Supervisor, Handoffs, Fan-out/Fan-in, очереди задач, идемпотентность, A/B-тестирование промптов. *Финальный проект:* end-to-end мультиагентная система.

---

## Текущий прогресс: Этап 1, Урок 1 (в процессе)

### Пройденная теория Урока 1
- **LLM полностью stateless:** `(system_prompt + history + tools_schema) -> ответ`.
- **Агент** — это цикл `while/for` в коде, который хранит историю `messages`, исполняет запрошенные моделью `tool_calls` и возвращает результат обратно с ролью `tool` и `tool_call_id`.
- **4 правила продакшена:**
  1. Всегда задавать `max_steps`.
  2. Ошибки инструментов возвращать модели как JSON/текст, а не ронять процесс.
  3. Валидировать аргументы от LLM до вызова бизнес-логики.
  4. Относиться к `description` инструментов как к части промпта.

### Текущее задание №1 (на 100% чистом Python без внешних библиотек)
Взять стартовый шаблон ниже (на `urllib.request` + `json`, с `list_files` и `read_file` внутри `./sandbox`), **дописать 3-й инструмент `search_text(dir, query)`** и проверить многошаговый сценарий поиска и чтения файла.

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

## Что делать дальше в новом чате
Продолжай обучение с **Урока 1**: дождись моего решения задания №1 (или помоги с его отладкой), сделай код-ревью и переведи к **Уроку 2 (Structured Outputs и Workflow vs Agent)**.
