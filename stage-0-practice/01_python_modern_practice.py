"""Мини-практика к Модулю 0.1: Современный Python для AI-агентов.

Чистая стандартная библиотека Python 3.12 (ничего ставить не нужно).
Запуск самопроверки:
    python stage-0-practice/01_python_modern_practice.py
"""

from __future__ import annotations

import asyncio
import time
from dataclasses import dataclass
from pathlib import Path
from typing import Literal


# ---------------------------------------------------------------------------
# Задание 1. Безопасный путь внутри песочницы (pathlib)
# ---------------------------------------------------------------------------
def safe_resolve(sandbox: Path, rel_path: str) -> Path:
    """Возвращает абсолютный нормализованный путь внутри sandbox.

    Если rel_path пытается выйти за пределы sandbox (например, "../secret.txt"
    или абсолютный путь за пределами песочницы) — выбрасывает ValueError.

    Подсказка:
        1. root = sandbox.resolve()
        2. target = (root / rel_path).resolve()
        3. Проверить: target == root or root in target.parents
    """
    raise NotImplementedError("Реализуйте safe_resolve()")


# ---------------------------------------------------------------------------
# Задание 2. Параллельный запуск инструментов (asyncio.TaskGroup + timeout)
# ---------------------------------------------------------------------------
async def _fake_tool_call(name: str, delay_s: float) -> str:
    """Имитация I/O-вызова инструмента (например, запрос к API или БД)."""
    await asyncio.sleep(delay_s)
    return f"ok:{name}"


async def fetch_all_tools_concurrently(
    calls: list[tuple[str, float]],
    timeout_s: float = 1.0,
) -> dict[str, str]:
    """Запускает все (name, delay_s) КОНКУРЕНТНО и возвращает {name: result}.

    Требования:
    - Используйте asyncio.TaskGroup() (или asyncio.gather()) внутри asyncio.timeout(timeout_s).
    - При превышении timeout_s должно возникать TimeoutError.
    """
    raise NotImplementedError("Реализуйте fetch_all_tools_concurrently()")


# ---------------------------------------------------------------------------
# Задание 3. Типизированный результат инструмента (dataclass + Literal)
# ---------------------------------------------------------------------------
@dataclass(slots=True)
class ToolResult:
    """Результат вызова инструмента агента.

    Поля:
    - tool: str
    - status: Literal["ok", "error"]
    - output: str | None = None
    - error: str | None = None
    """

    tool: str
    status: Literal["ok", "error"]
    output: str | None = None
    error: str | None = None


def format_result(res: ToolResult) -> str:
    """Форматирует ToolResult в одну строку для лога агента.

    Ожидаемый формат:
    - если status == "ok":    f"[OK] {res.tool}: {res.output or ''}"
    - если status == "error": f"[ERR] {res.tool}: {res.error or 'unknown error'}"
    """
    raise NotImplementedError("Реализуйте format_result()")


# ---------------------------------------------------------------------------
# Встроенная самопроверка (не меняйте этот блок)
# ---------------------------------------------------------------------------
def _check_task_1() -> None:
    root = Path("./sandbox_test").resolve()
    ok_path = safe_resolve(root, "docs/readme.md")
    assert ok_path == (root / "docs" / "readme.md").resolve(), f"Неверный путь: {ok_path}"

    assert safe_resolve(root, ".") == root, "Точка '.' должна указывать на корень sandbox"

    for bad in ("../outside.txt", "docs/../../outside.txt"):
        try:
            safe_resolve(root, bad)
        except ValueError:
            continue
        raise AssertionError(f"Ожидался ValueError для небезопасного пути: {bad}")


async def _check_task_2() -> None:
    calls = [("docs", 0.25), ("db", 0.20), ("tickets", 0.30)]
    t0 = time.perf_counter()
    res = await fetch_all_tools_concurrently(calls, timeout_s=1.0)
    elapsed = time.perf_counter() - t0

    assert res == {
        "docs": "ok:docs",
        "db": "ok:db",
        "tickets": "ok:tickets",
    }, f"Неожиданный результат: {res}"
    assert elapsed < 0.55, (
        f"Слишком медленно ({elapsed:.2f}s)! Похоже, вызовы шли последовательно (~0.75s) "
        "вместо параллельных (~0.30s)."
    )

    try:
        await fetch_all_tools_concurrently([("slow", 0.5)], timeout_s=0.1)
    except TimeoutError:
        pass
    else:
        raise AssertionError("Ожидался TimeoutError при превышении timeout_s")


def _check_task_3() -> None:
    ok_msg = format_result(ToolResult(tool="list_files", status="ok", output="3 files"))
    assert ok_msg == "[OK] list_files: 3 files", f"Неверный формат OK: {ok_msg!r}"

    err_msg = format_result(ToolResult(tool="read_file", status="error", error="not found"))
    assert err_msg == "[ERR] read_file: not found", f"Неверный формат ERR: {err_msg!r}"

    err_default = format_result(ToolResult(tool="search_text", status="error"))
    assert err_default == "[ERR] search_text: unknown error", f"Неверный дефолт ERR: {err_default!r}"


def main() -> None:
    checks = [
        ("1. safe_resolve (pathlib)", lambda: _check_task_1()),
        ("2. fetch_all_tools_concurrently (asyncio)", lambda: asyncio.run(_check_task_2())),
        ("3. ToolResult & format_result (typing)", lambda: _check_task_3()),
    ]

    passed = 0
    print("=== Самопроверка Модуля 0.1 ===\n")
    for title, fn in checks:
        try:
            fn()
            print(f"[PASS] {title}")
            passed += 1
        except NotImplementedError as exc:
            print(f"[TODO] {title} — {exc}")
        except AssertionError as exc:
            print(f"[FAIL] {title} — {exc}")
        except Exception as exc:
            print(f"[FAIL] {title} — {type(exc).__name__}: {exc}")

    print(f"\nИтог: {passed}/{len(checks)} готово.")
    if passed == len(checks):
        print("Отлично! Все 3 задания Модуля 0.1 пройдены.")


if __name__ == "__main__":
    main()
