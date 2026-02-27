#!/usr/bin/env python3
"""
Rich Terminal Dashboard — 实时终端仪表盘演示。

用法:
    python test.py [--fps 4] [--no-rain]
"""
import sys
import time
import random
import argparse
import shutil
from datetime import datetime

try:
    from rich.console import Console
    from rich.layout import Layout
    from rich.panel import Panel
    from rich.live import Live
    from rich.table import Table
    from rich.text import Text
    from rich import box
    from rich.align import Align
except ImportError:
    print("需要安装 rich 库: pip install rich")
    sys.exit(1)

console = Console()

MIN_WIDTH = 60
MIN_HEIGHT = 18


def check_terminal_size():
    """检查终端尺寸是否足够。"""
    cols, rows = shutil.get_terminal_size((80, 24))
    if cols < MIN_WIDTH or rows < MIN_HEIGHT:
        console.print(
            f"[yellow]⚠ 终端太小 ({cols}×{rows})，建议至少 {MIN_WIDTH}×{MIN_HEIGHT}[/yellow]"
        )
        return False
    return True


def make_layout():
    """定义面板布局。"""
    layout = Layout(name="root")
    layout.split(
        Layout(name="header", size=3),
        Layout(name="main", ratio=1),
        Layout(name="footer", size=3),
    )
    layout["main"].split_row(
        Layout(name="side", ratio=1),
        Layout(name="body", ratio=2),
    )
    return layout


def get_header():
    """顶部标题栏。"""
    grid = Table.grid(expand=True)
    grid.add_column(justify="left", ratio=1)
    grid.add_column(justify="right")
    grid.add_row(
        "[bold cyan]🚀 RICH TERMINAL DASHBOARD[/bold cyan]",
        datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
    )
    return Panel(grid, style="white on blue")


def get_side_panel():
    """左侧系统状态面板（模拟数据）。"""
    table = Table(show_header=False, box=box.SIMPLE, expand=True)
    table.add_column("Metric")
    table.add_column("Value", justify="right")

    cpu = random.randint(10, 95)
    mem = random.randint(20, 85)
    disk = random.randint(30, 90)

    def color(val, warn=60, crit=85):
        return "green" if val < warn else "yellow" if val < crit else "red"

    table.add_row("CPU", f"[{color(cpu)}]{cpu}%[/{color(cpu)}]")
    table.add_row("RAM", f"[{color(mem, 70)}]{mem}%[/{color(mem, 70)}]")
    table.add_row("Disk", f"[{color(disk, 75)}]{disk}%[/{color(disk, 75)}]")
    table.add_row("Threads", str(random.randint(50, 200)))
    table.add_row("Net ⬇", f"{random.randint(10, 900)} KB/s")
    table.add_row("Net ⬆", f"{random.randint(5, 300)} KB/s")

    return Panel(table, title="[bold]System Stats[/bold]", border_style="cyan")


def get_body_panel(tick, show_rain=True):
    """主体动画区域（火柴人 + 可选雨）。"""
    cols, rows = shutil.get_terminal_size((80, 24))
    height = max(8, rows - 12)
    width = max(30, cols - 35)

    rng = random.Random()
    lines = []

    for row in range(height):
        if show_rain:
            rng.seed(row - tick)
            line = [
                "[blue]│[/blue]" if rng.random() > 0.95 else " " for _ in range(width)
            ]
        else:
            line = [" "] * width
        lines.append(line)

    frames = [
        ["  O  ", " /|\\ ", " / \\ "],
        [" \\O/ ", "  |  ", " / \\ "],
        ["  O  ", " /|\\ ", "  |  "],
    ]
    frame = frames[tick % len(frames)]

    eff_width = max(1, width - 10)
    pos = tick % (eff_width * 2)
    if pos > eff_width:
        pos = (eff_width * 2) - pos
    pos += 5

    stick_y = height - 4
    for r, row_str in enumerate(frame):
        if 0 <= stick_y + r < height:
            for c, char in enumerate(row_str):
                if char != " ":
                    target_x = pos + c
                    if 0 <= target_x < width:
                        lines[stick_y + r][target_x] = (
                            f"[bold cyan]{char}[/bold cyan]"
                        )

    text = "\n".join("".join(line) for line in lines)
    return Panel(Text.from_markup(text), title="Animation Zone", border_style="green")


def get_footer():
    """底部提示。"""
    return Panel(Align.center("按 [bold]Ctrl+C[/bold] 退出"), style="dim")


def main():
    """入口。"""
    parser = argparse.ArgumentParser(description="Rich 终端仪表盘")
    parser.add_argument("--fps", type=int, default=4, help="刷新帧率 (默认 4)")
    parser.add_argument("--no-rain", action="store_true", help="关闭雨效果")
    args = parser.parse_args()

    fps = max(1, min(args.fps, 30))
    check_terminal_size()

    layout = make_layout()
    console.clear()

    tick = 0
    try:
        with Live(layout, console=console, refresh_per_second=fps, screen=True):
            while True:
                layout["header"].update(get_header())
                layout["side"].update(get_side_panel())
                layout["body"].update(get_body_panel(tick, show_rain=not args.no_rain))
                layout["footer"].update(get_footer())
                tick += 1
                time.sleep(1.0 / fps)
    except KeyboardInterrupt:
        pass

    console.print("[green]Dashboard closed.[/green]")


if __name__ == "__main__":
    main()