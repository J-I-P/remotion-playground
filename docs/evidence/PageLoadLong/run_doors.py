#!/usr/bin/env python3
"""同一個地址，敲對門（443）和敲錯門（3000）各要多久、得到什麼。條件同 run_experiment.py 的基準。

用法：sudo python3 run_doors.py，結果寫到 doors.json。
"""
import json, os, statistics, subprocess, sys, time
import run_experiment as e

KNOCK = """
import socket, time, json
out = {}
for port in (443, 3000):
    out[port] = []
    for _ in range(15):
        s = socket.socket(); t = time.monotonic()
        try: s.connect(("%s", port)); r = "connected"
        except ConnectionRefusedError: r = "refused"
        out[port].append([r, round((time.monotonic() - t) * 1000, 1)]); s.close()
print(json.dumps(out))
""" % e.WEB
OPEN = "import socket,time; s=socket.socket(); s.bind(('%s',443)); s.listen(50); print('ready',flush=True); time.sleep(60)" % e.WEB

site = None
try:
    fds = []
    for ns, me, peer in (("yp_box", e.BOX, e.WEB), ("yp_web", e.WEB, e.BOX)):
        e.sh(f"ip netns add {ns}")
        fds.append(e.tun(ns))
        e.sh(f"ip -n {ns} addr add {me} peer {peer} dev tun0")
        e.sh(f"ip -n {ns} link set tun0 mtu 1500 up")
    e.Road(*fds).start()
    site = subprocess.Popen(["ip", "netns", "exec", "yp_web", sys.executable, "-c", OPEN], stdout=subprocess.PIPE, text=True)
    site.stdout.readline()
    raw = json.loads(subprocess.run(["ip", "netns", "exec", "yp_box", sys.executable, "-c", KNOCK], check=True, capture_output=True, text=True).stdout)
finally:
    if site:
        site.kill()
    for ns in ("yp_box", "yp_web"):
        subprocess.run(["ip", "netns", "del", ns], capture_output=True)
data = {p: {"answers": sorted({r for r, _ in v}), "runs": len(v), "median_ms": statistics.median(t for _, t in v)} for p, v in raw.items()}
with open(os.path.join(e.HERE, "doors.json"), "w") as f:
    json.dump(data, f, indent=2)
    f.write("\n")
print(data)
