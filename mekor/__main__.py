"""python -m mekor  ->  starts the local server and opens the browser."""
import socket
import sys
import threading
import webbrowser

from . import config
from .server import serve


def port_free(port):
    with socket.socket() as s:
        return s.connect_ex((config.HOST, port)) != 0


def main():
    port = config.PORT
    url = f"http://{config.HOST}:{port}"
    if not port_free(port):
        print(f"Mekor is already running: {url}")
        webbrowser.open(url)
        return 0
    print(f"Mekor is running at {url}  (Ctrl+C to stop)")
    threading.Timer(1.0, webbrowser.open, args=(url,)).start()
    try:
        serve(port=port)
    except KeyboardInterrupt:
        print("\nBye")
    return 0


if __name__ == "__main__":
    sys.exit(main())
