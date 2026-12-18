"""Check the curriculum, export notebooks, and optionally run the trusted examples."""
import argparse
import json
from pathlib import Path
import subprocess
import sys
import tempfile

root = Path(__file__).resolve().parents[1]
notebooks = root / "notebooks"


def cell(kind, text):
    record = {"cell_type": kind, "metadata": {}, "source": text.splitlines(True)}
    if kind == "code":
        record.update(execution_count=None, outputs=[])
    return record


def check_lesson(lesson, name):
    for field in ["title", "lead", "code", "output", "pitfall", "task", "solution"]:
        assert lesson[field].strip(), (name, field)
    assert len(lesson["parts"]) >= 3
    assert all(len(p) == 2 and all(p) for p in lesson["parts"])
    q = lesson["quiz"]
    assert len(q) == 6 and q[4] in (0, 1, 2) and len(set(q[1:4])) == 3
    assert q[0] and q[5]
    compile(lesson["code"], name, "exec")


def run_example(code, name):
    with tempfile.TemporaryDirectory() as work:
        proc = subprocess.run(
            [sys.executable, "-c", code], cwd=work, capture_output=True,
            text=True, timeout=90
        )
    if proc.returncode or not proc.stdout.strip():
        raise RuntimeError(f"{name}\n{proc.stderr}")
    print(name, proc.stdout.strip(), flush=True)


def main():
    args = argparse.ArgumentParser(description=__doc__)
    args.add_argument("--run", action="store_true", help="Run every lesson in a fresh process")
    args.add_argument("--write", action="store_true", help="Regenerate per-module notebooks")
    options = args.parse_args()
    paths = sorted((root / "courses").glob("[0-9][0-9].json"))
    assert len(paths) == 16
    total = 0
    if options.write:
        notebooks.mkdir(exist_ok=True)
    for n, path in enumerate(paths, start=1):
        m = path.stem
        assert int(m) == n
        module = json.loads(path.read_text(encoding="utf8"))
        lessons = module["lessons"]
        assert (root / f"assets/{n}.webp").exists()
        assert len(set(l["title"] for l in lessons)) == len(lessons)
        cells = [cell("markdown", f"# {m} · {module['title']}\n\n{module['intro']}\n\n"
                      "可单独运行任意一节。使用 Python 3，部分示例依赖 NumPy 或 PyTorch。")]
        for i, l in enumerate(lessons, 1):
            key = f"{m}-{i:02}"
            check_lesson(l, key)
            total += 1
            if options.run:
                run_example(l["code"], key)
            text = f"## {key} · {l['title']}\n\n{l['lead']}"
            for title, body in l["parts"]:
                text += f"\n\n### {title}\n\n{body}"
            cells.append(cell("markdown", text))
            cells.append(cell("code", l["code"]))
            cells.append(cell("markdown", f"**预期输出与解读**　{l['output']}\n\n"
                              f"**易错点**　{l['pitfall']}\n\n**试一试**　{l['task']}\n\n"
                              f"[解法与随堂挑战](https://fei-good.github.io/tensor-trail/#/learn/{key})"))
        notebook = {
            "cells": cells, "nbformat": 4, "nbformat_minor": 4,
            "metadata": {"kernelspec": {"display_name": "Python 3", "language": "python", "name": "python3"}}
        }
        target = notebooks / f"{m}.ipynb"
        if options.write:
            target.write_text(json.dumps(notebook, indent=1, ensure_ascii=False) + "\n", encoding="utf8")
        assert json.loads(target.read_text(encoding="utf8")) == notebook, target
    print(f"{len(paths)} modules, {total} lessons, notebooks up to date")


if __name__ == "__main__":
    main()
