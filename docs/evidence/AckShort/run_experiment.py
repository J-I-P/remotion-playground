#!/usr/bin/env python3
"""AckShort 實測：丟掉第一次寄出的資料，觀察重寄與回條。

用法：sudo python3 docs/evidence/AckShort/run_experiment.py [輸出資料夾]
需要 Linux、root、iptables、tcpdump。
流程：啟動 server(127.0.0.1:4000) → 啟動 tcpdump(-i lo) → client 連線
→ 加 iptables 規則丟掉長度 >=120 的資料包 → 寄 100 位元組 → 0.1 秒後刪規則。
輸出：tcpdump_raw.txt（原始輸出）、server_output.txt、versions.txt。
"""
import os, platform, socket, subprocess, sys, threading, time

PORT = 4000
OUT = sys.argv[1] if len(sys.argv) > 1 else os.path.dirname(os.path.abspath(__file__))
RULE = ["INPUT", "-i", "lo", "-p", "tcp", "--dport", str(PORT),
        "-m", "length", "--length", "120:", "-j", "DROP"]
log = []


def server(ready):
    s = socket.socket()
    s.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
    s.bind(("127.0.0.1", PORT))
    s.listen(1)
    ready.set()
    c, _ = s.accept()
    got = 0
    while got < 100:
        d = c.recv(4096)
        if not d:
            break
        got += len(d)
    log.append(f"server got {got} bytes")
    c.close()
    s.close()


def sh(*a):
    return subprocess.run(a, check=True, capture_output=True, text=True)


def version(*a):
    r = subprocess.run(a, capture_output=True, text=True)
    return (r.stdout + r.stderr).strip().splitlines()[0]


with open(os.path.join(OUT, "versions.txt"), "w") as f:
    f.write(f"kernel: {platform.release()}\npython: {platform.python_version()}\n")
    f.write(f"tcpdump: {version('tcpdump', '--version')}\niptables: {version('iptables', '-V')}\n")

ready = threading.Event()
t = threading.Thread(target=server, args=(ready,))
t.start()
ready.wait()
dump = subprocess.Popen(
    ["tcpdump", "-i", "lo", "-n", "-tt", "-l", f"tcp port {PORT}"],
    stdout=open(os.path.join(OUT, "tcpdump_raw.txt"), "w"),
    stderr=subprocess.DEVNULL,
)
time.sleep(1.0)
cl = socket.create_connection(("127.0.0.1", PORT))
time.sleep(0.3)
sh("iptables", "-I", *RULE)
try:
    cl.sendall(b"x" * 100)
    time.sleep(0.1)
finally:
    sh("iptables", "-D", *RULE)
t.join(timeout=10)
time.sleep(0.5)
cl.close()
time.sleep(0.5)
dump.terminate()
dump.wait()
with open(os.path.join(OUT, "server_output.txt"), "w") as f:
    f.write("\n".join(log) + "\n")
print("\n".join(log))
