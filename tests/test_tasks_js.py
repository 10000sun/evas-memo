"""static/tasks.js(미리보기 할 일 체크박스) 단위 테스트를 node로 돌린다. node가 없으면 건너뜀."""
import shutil
import subprocess
from pathlib import Path

import pytest


@pytest.mark.skipif(not shutil.which("node"), reason="node가 없으면 건너뛴다")
def test_tasks_node_unit_tests():
    r = subprocess.run(["node", "--test", str(Path(__file__).parent / "tasks.test.js")],
                       capture_output=True, text=True, encoding="utf-8", timeout=60)
    assert r.returncode == 0, r.stdout + r.stderr
