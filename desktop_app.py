import ctypes
import socket
import sys
import threading
import time
from pathlib import Path

if sys.platform == "win32":
    try:
        ctypes.windll.shell32.SetCurrentProcessExplicitAppUserModelID("FinSageAI.Desktop.App")
    except Exception:
        pass

import httpx
import uvicorn
import webview

ROOT_DIR = Path(__file__).resolve().parent
BACKEND_DIR = ROOT_DIR / "backend"
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

from app.main import app  # noqa: E402


def find_free_port(preferred: int = 8000) -> int:
    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
        if s.connect_ex(("127.0.0.1", preferred)) != 0:
            return preferred
    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
        s.bind(("127.0.0.1", 0))
        return int(s.getsockname()[1])


def wait_for_server(url: str, timeout_sec: float = 15.0) -> bool:
    deadline = time.time() + timeout_sec
    while time.time() < deadline:
        try:
            r = httpx.get(f"{url}/health", timeout=1.0)
            if r.status_code == 200:
                return True
        except Exception:
            pass
        time.sleep(0.2)
    return False


def main():
    frontend_dist = ROOT_DIR / "frontend" / "dist" / "index.html"
    if not frontend_dist.exists():
        print("Error: frontend/dist/index.html not found. Run 'npm run build' in frontend/ first.")
        sys.exit(1)

    port = find_free_port(8000)
    base_url = f"http://127.0.0.1:{port}"

    config = uvicorn.Config(app, host="127.0.0.1", port=port, log_level="warning")
    server = uvicorn.Server(config)

    thread = threading.Thread(target=server.run, daemon=True)
    thread.start()

    if not wait_for_server(base_url):
        print("Error: FinSage AI backend failed to start.")
        sys.exit(1)

    icon_path = ROOT_DIR / "finsage_v2.ico"

    webview.create_window(
        title="FinSage AI — Financial Intelligence Platform",
        url=base_url,
        width=1360,
        height=860,
        min_size=(1024, 680),
        background_color="#060d1b",
    )
    webview.start(icon=str(icon_path) if icon_path.exists() else None)

    server.should_exit = True
    thread.join(timeout=3.0)


if __name__ == "__main__":
    main()
