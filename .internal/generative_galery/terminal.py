"""Status colors for interactive gallery commands."""

import os
import sys


COLORS = {
    "success": "\033[32m",
    "warning": "\033[33m",
    "error": "\033[31m",
    "info": "\033[36m",
}
RESET = "\033[0m"


def supports_color(stream):
    if not stream.isatty() or os.environ.get("NO_COLOR") or os.environ.get("TERM") == "dumb":
        return False
    if os.name != "nt":
        return True

    # Enable ANSI processing in an attached Windows console.
    import ctypes
    import msvcrt
    from ctypes import wintypes

    try:
        handle = wintypes.HANDLE(msvcrt.get_osfhandle(stream.fileno()))
        mode = wintypes.DWORD()
        console = ctypes.windll.kernel32
        return bool(console.GetConsoleMode(handle, ctypes.byref(mode))
                    and console.SetConsoleMode(handle, mode.value | 0x0004))
    except (AttributeError, OSError, ValueError):
        return False


def status(level, message, *, file=None):
    stream = sys.stdout if file is None else file
    if supports_color(stream):
        message = f"{COLORS[level]}{message}{RESET}"
    print(message, file=stream)
