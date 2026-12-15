"""Build the AgentCore Runtime direct-code zip for the scam caller.

AgentCore runs the zip on Python 3.13, Amazon Linux 2023, arm64. Installs
requirements.txt as arm64 Linux wheels with uv (no Docker), adds agent.py at the
zip root, and writes POSIX permissions. Adapted from
aws-samples/sample-nova-sonic-websocket-agentcore scripts/package_agent.py (MIT-0).

  uv run --no-project python agents/scam-caller/package.py <out.zip>
"""

import os
import shutil
import subprocess
import sys
import tempfile
import zipfile
from pathlib import Path

HERE = Path(__file__).resolve().parent
ENTRY_POINT = "agent.py"
FIXED_DATE = (1980, 1, 1, 0, 0, 0)


def main() -> int:
    out = Path(sys.argv[1]).resolve()
    with tempfile.TemporaryDirectory(prefix="scam-caller-") as tmp:
        stage = Path(tmp) / "pkg"
        subprocess.run(
            ["uv", "pip", "install", "--quiet", "--requirement", str(HERE / "requirements.txt"),
             "--target", str(stage), "--python-platform", "aarch64-manylinux2014",
             "--python-version", "3.13", "--only-binary", ":all:"],
            check=True,
        )
        shutil.copy2(HERE / ENTRY_POINT, stage / ENTRY_POINT)
        # The call scripts ship inside the zip, so a script change is reviewed in a PR and deployed with the agent.
        shutil.copy2(HERE.parents[1] / "content" / "calls.json", stage / "calls.json")
        out.parent.mkdir(parents=True, exist_ok=True)
        with zipfile.ZipFile(out, "w", zipfile.ZIP_DEFLATED, compresslevel=6) as zf:
            for root, dirs, names in os.walk(stage):
                dirs[:] = sorted(d for d in dirs if d != "__pycache__")
                rel = Path(root).relative_to(stage).as_posix()
                for name in sorted(names):
                    if name.endswith(".pyc"):
                        continue
                    arc = name if rel == "." else f"{rel}/{name}"
                    info = zipfile.ZipInfo(arc, FIXED_DATE)
                    info.create_system = 3
                    exe = name.endswith(".so") or ".so." in name or "/bin/" in f"/{arc}"
                    info.external_attr = (0o100755 if exe else 0o100644) << 16
                    info.compress_type = zipfile.ZIP_DEFLATED
                    zf.writestr(info, (Path(root) / name).read_bytes())
    print(f"wrote {out} ({out.stat().st_size / 1e6:.1f} MB)")
    return 0


if __name__ == "__main__":
    sys.exit(main())
