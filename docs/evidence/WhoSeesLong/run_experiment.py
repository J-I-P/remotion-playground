#!/usr/bin/env python3
"""WhoSeesLong 實測：同一次上網，Wi-Fi、電信公司和網站各看得到什麼？

用法：sudo NODE_PATH=<放 playwright 的資料夾> python3 run_experiment.py [輪數] [輸出檔]
需要 Linux、root、iproute2、iptables、tcpdump、certutil、openssl、Go、Node、Playwright 的 Chromium。
只動自己建立的 network namespace，只連自己架的網站，密碼是編的測試值。

    筆電 192.168.1.23 ┐
                      ├ Wi-Fi 路由器 ── 電信公司 ── 網站 198.51.100.10、查詢伺服器 198.51.100.53
    手機 192.168.1.24 ┘ （NAT，對外都是 203.0.113.7）
"""
import json, math, os, platform, random, shutil, statistics, struct, subprocess, sys, tempfile, time

HERE = os.path.dirname(os.path.abspath(__file__))
HOME_IP, SITE, DNS = "203.0.113.7", "198.51.100.10", "198.51.100.53"
PASS, NOTE, PATH = "test-pass-0000", "cannot-sleep-again", "/mood/sleepless"
NS = ["yw_laptop", "yw_phone", "yw_wifi", "yw_isp", "yw_site"]
LINKS = [("yw_laptop", "192.168.1.23/24", "yw_wifi", None, "laptop"), ("yw_phone", "192.168.1.24/24", "yw_wifi", None, "phone"),
         ("yw_wifi", HOME_IP + "/24", "yw_isp", "203.0.113.1/24", "wan"), ("yw_isp", "198.51.100.1/24", "yw_site", SITE + "/24", "site")]
ENV = {k: v for k, v in os.environ.items() if not k.lower().endswith("_proxy")}


def sh(cmd, **kw):
    return subprocess.run(cmd.split(), check=True, capture_output=True, text=True, **kw).stdout


def inside(ns, *cmd, **kw):
    return subprocess.Popen(["ip", "netns", "exec", ns, *cmd], stdin=subprocess.PIPE, stdout=subprocess.PIPE, text=True, env={**ENV, **kw.pop("env", {})}, **kw)


def network():
    for ns in NS:
        sh(f"ip netns add {ns}")
        sh(f"ip -n {ns} link set lo up")
        sh(f"ip netns exec {ns} sysctl -qw net.ipv4.ip_forward=1")
    sh("ip -n yw_wifi link add lan type bridge")
    sh("ip -n yw_wifi addr add 192.168.1.1/24 dev lan")
    sh("ip -n yw_wifi link set lan up")
    for a, ip_a, b, ip_b, name in LINKS:
        sh(f"ip -n {a} link add {name} type veth peer name {name}x netns {b}")
        sh(f"ip -n {a} addr add {ip_a} dev {name}")
        sh(f"ip -n {b} addr add {ip_b} dev {name}x" if ip_b else f"ip -n {b} link set {name}x master lan")
        for ns, dev in ((a, name), (b, name + "x")):
            sh(f"ip -n {ns} link set {dev} up")
    sh(f"ip -n yw_site addr add {DNS}/24 dev sitex")
    for ns, via in (("yw_laptop", "192.168.1.1"), ("yw_phone", "192.168.1.1"), ("yw_wifi", "203.0.113.1"), ("yw_site", "198.51.100.1")):
        sh(f"ip -n {ns} route add default via {via}")
    sh("ip netns exec yw_wifi iptables -t nat -A POSTROUTING -o wan -j MASQUERADE")
    for ns in NS[:2]:
        os.makedirs(f"/etc/netns/{ns}", exist_ok=True)
        with open(f"/etc/netns/{ns}/resolv.conf", "w") as f:
            f.write(f"nameserver {DNS}\n")


def certs(d):
    """一個測試用的發證單位，和它發的四張憑證；再加一個壞人自己的發證單位。"""
    def ca(name):
        sh(f"openssl req -x509 -newkey ec -pkeyopt ec_paramgen_curve:prime256v1 -nodes -days 30 -subj /CN={name} -keyout {name}.key -out {name}.crt", cwd=d)

    def issue(out, by, san):
        sh(f"openssl req -newkey ec -pkeyopt ec_paramgen_curve:prime256v1 -nodes -subj /CN=x -keyout {out}.key -out {out}.csr", cwd=d)
        with open(f"{d}/{out}.ext", "w") as f:
            f.write(f"subjectAltName={san}\nextendedKeyUsage=serverAuth\n")
        sh(f"openssl x509 -req -in {out}.csr -CA {by}.crt -CAkey {by}.key -CAcreateserial -days 20 -extfile {out}.ext -out {out}.crt", cwd=d)

    ca("ca"), ca("badca")
    issue("diary", "ca", "DNS:diary.test")
    issue("dairy", "ca", "DNS:dairy.test")  # 名字只差一個字，也申請得到憑證
    issue("public", "ca", "DNS:public.test")
    issue("dns", "ca", f"IP:{DNS}")
    issue("forged", "badca", "DNS:diary.test")  # 壞人自己印的


def trust(home, *cas):
    """每個瀏覽器環境信任哪些發證單位。"""
    db = f"{home}/.pki/nssdb"
    os.makedirs(db)
    sh(f"certutil -d sql:{db} -N --empty-password")
    for c in cas:
        sh(f"certutil -d sql:{db} -A -t C,, -n {os.path.basename(c)} -i {c}")


# ---- 讀錄到的封包 ----
def read_pcap(path):
    """回傳 [(來源, 目的, 協定, 來源埠, 目的埠, 序號, 內容)]"""
    raw, at, rows = open(path, "rb").read(), 24, []
    while at + 16 <= len(raw):
        n = struct.unpack("<I", raw[at + 8:at + 12])[0]
        p = raw[at + 16 + 14:at + 16 + n]
        at += 16 + n
        if len(p) < 20 or p[0] >> 4 != 4:
            continue
        ihl, size = (p[0] & 15) * 4, struct.unpack("!H", p[2:4])[0]
        src, dst = (".".join(map(str, p[i:i + 4])) for i in (12, 16))
        t = p[ihl:size]
        sp, dp = struct.unpack("!HH", t[:4])
        if p[9] == 6:
            rows.append((src, dst, "tcp", sp, dp, struct.unpack("!I", t[4:8])[0], t[(t[12] >> 4) * 4:]))
        elif p[9] == 17:
            rows.append((src, dst, "udp", sp, dp, 0, t[8:]))
    return rows


def streams(rows):
    """同一條連線、同一個方向的內容，照順序接起來。"""
    flows = {}
    for src, dst, proto, sp, dp, seq, data in rows:
        if data:
            flows.setdefault((proto, src, sp, dst, dp), {})[seq if proto == "tcp" else len(flows)] = data
    return {k: b"".join(v[s] for s in sorted(v)) for k, v in flows.items()}


def seen(rows):
    fl = streams(rows)
    blob = b"\n".join(fl.values())
    dns = b"\n".join(v for k, v in fl.items() if 53 in (k[2], k[4]))
    rest = b"\n".join(v for k, v in fl.items() if 53 not in (k[2], k[4]))
    return {
        "name": b"diary" in blob, "name_in_lookup": b"diary" in dns, "name_in_first_letter": b"diary" in rest, "cover_name": b"public" in blob,
        "page": PATH.encode() in blob, "password": PASS.encode() in blob, "note": NOTE.encode() in blob,
        "site_address": any(SITE in (r[0], r[1]) for r in rows), "from": sorted({r[0] for r in rows if r[1] in (SITE, DNS)}),
        "bytes_back": sum(len(r[6]) for r in rows if r[0] == SITE),
    }


class Tap:
    """在 Wi-Fi 和電信公司各錄一份。"""
    def __init__(self, d):
        self.d, self.p = d, {}

    def __enter__(self):
        for who, ns, dev in (("wifi", "yw_wifi", "lan"), ("isp", "yw_isp", "wanx")):
            f = f"{self.d}/{who}.pcap"
            p = subprocess.Popen(["ip", "netns", "exec", ns, "tcpdump", "-i", dev, "-s0", "-U", "--immediate-mode", "-B", "65536", "-w", f, "ip"], stderr=subprocess.PIPE, text=True)
            while "listening" not in p.stderr.readline():
                pass
            self.p[who] = (p, f)
        return self

    def __exit__(self, *a):
        last = -1  # 等錄到的檔案不再變大才停
        while (now := sum(os.path.getsize(f) for _, f in self.p.values())) != last:
            last = now
            time.sleep(0.25)
        for p, _ in self.p.values():
            p.terminate()
            err = p.communicate()[1]
            assert "0 packets dropped by kernel" in err, err
        self.rows = {w: read_pcap(f) for w, (_, f) in self.p.items()}


class Talk:
    def __init__(self, p):
        self.p = p

    def ask(self, x):
        self.p.stdin.write((x if isinstance(x, str) else json.dumps(x)) + "\n")
        self.p.stdin.flush()
        return self.p.stdout.readline()


class Site(Talk):
    def set(self, **kw):
        self.log = []
        self.p.stdin.write(json.dumps(kw) + "\n")
        self.p.stdin.flush()
        return self.until_set()

    def until_set(self):
        rows = []
        while True:
            r = json.loads(self.p.stdout.readline())
            if "set" in r:
                return rows
            rows.append(r)


def keys(path):
    """握手做出來的鑰匙。CLIENT_HANDSHAKE 那把在檢查憑證之前就有了，另一把之後才用來鎖內容。"""
    try:
        return {(l.split()[0], l.split()[2]) for l in open(path) if l.startswith(("CLIENT_TRAFFIC_SECRET_0", "CLIENT_HANDSHAKE"))}
    except FileNotFoundError:
        return set()


def main():
    rounds = int(sys.argv[1]) if len(sys.argv) > 1 else 15
    out = sys.argv[2] if len(sys.argv) > 2 else os.path.join(HERE, "result.json")
    d = tempfile.mkdtemp(prefix="yw")
    procs, res, fresh = [], {}, 0
    certs(d)
    sh(f"go build -o {d}/site {HERE}/site.go", env={**ENV, "GOCACHE": "/tmp/gocache"})
    homes = {"plain": ["ca.crt"], "infected": ["ca.crt", "badca.crt"]}
    for h, cas in homes.items():
        trust(f"{d}/{h}", *(f"{d}/{c}" for c in cas))
    try:
        network()
        site = Site(inside("yw_site", f"{d}/site", "site", cwd=d))
        procs.append(site.p)
        assert "ready" in site.p.stdout.readline()
        br = {}
        for name, ns, home in (("laptop", "yw_laptop", "plain"), ("phone", "yw_phone", "plain"), ("infected", "yw_laptop", "infected")):
            br[name] = Talk(inside(ns, "node", f"{HERE}/browse.cjs", env={"HOME": f"{d}/{home}"}))
            procs.append(br[name].p)

        def go(who="laptop", dir=None, **kw):
            nonlocal fresh
            fresh += 1
            r = json.loads(br[who].ask({"dir": f"{d}/b{dir or fresh}", "phone": who == "phone", **kw}))
            if not dir:
                shutil.rmtree(f"{d}/b{fresh}", ignore_errors=True)
            return r

        def trip(base):
            return [{"url": base + PATH}, {"password": PASS, "note": NOTE}]

        # A. 同一次上網，三個位置各看一次。C. 名字藏不藏得住
        # http 和 https 用真的 Chromium。藏名字的四種用自己寫的小程式 site.go hide：這台機器的管理設定關掉了 Chromium 的 ECH
        cases = {"http": "http://diary.test", "https": "https://diary.test",
                 "small_client_plain": (0, 0), "small_client_private_lookup": (1, 0), "small_client_hidden_first_letter": (0, 1), "small_client_both": (1, 1)}
        res["views"] = {k: {"wifi": [], "isp": [], "site": []} for k in cases}
        for r in range(rounds):
            for k in list(cases)[r % 6:] + list(cases)[:r % 6]:
                how = cases[k]
                site.set(ech=not isinstance(how, str))
                with Tap(d) as tap:
                    if isinstance(how, str):
                        got = go(steps=trip(how))
                        assert got["status"] == [200, 200], got
                    else:
                        sh(f"ip netns exec yw_laptop {d}/site hide {how[0]} {how[1]}", cwd=d, env=ENV)
                log = site.set()
                assert len(log) == 2, log
                for w in ("wifi", "isp"):
                    res["views"][k][w].append(seen(tap.rows[w]))
                res["views"][k]["site"].append({"name": any(x["host"] == "diary.test" for x in log), "page": any(x["path"] == PATH for x in log), "password": any(x["password"] == PASS for x in log),
                                                "note": any(x["note"] == NOTE for x in log), "from": sorted({x["ip"] for x in log}), "ech": all(x["ech"] for x in log)})
        res["chromium"] = got["version"]

        # B. 中間人。每種情況都用全新的瀏覽器
        bad = {"nobody": (None, "laptop", {}, "https://diary.test"), "forged": ("forged", "laptop", {}, "https://diary.test"),
               "other_name": ("dairy", "laptop", {}, "https://diary.test"), "no_check": ("forged", "laptop", {"ignore": True}, "https://diary.test"),
               "trusts_bad_issuer": ("forged", "infected", {}, "https://diary.test"), "typo_site": (None, "laptop", {}, "https://dairy.test")}
        res["middle"] = {}
        for k, (c, who, kw, url) in bad.items():
            rows, mid = [], None
            for f in ("site.keys", "mitm-in.keys", "mitm-out.keys"):
                open(f"{d}/{f}", "w").close()
            site.set()
            if c:
                mid = inside("yw_wifi", f"{d}/site", "mitm", c, cwd=d)
                procs.append(mid)
                assert "ready" in mid.stdout.readline()
                sh("ip netns exec yw_wifi iptables -t nat -A PREROUTING -i lan -p tcp -d 198.51.100.10 --dport 443 -j REDIRECT --to-ports 8443")
            for r in range(rounds):
                kl = f"{d}/you{fresh}.keys"
                before = {f: keys(f"{d}/{f}") for f in ("site.keys", "mitm-in.keys", "mitm-out.keys")}
                got = go(who, steps=trip(url), keylog=kl, **kw)
                time.sleep(0.05)
                mine, new = keys(kl), {f: keys(f"{d}/{f}") - before[f] for f in before}
                rows.append({"opened": got["status"] == [200, 200], "error": got.get("error"), "same_key_you_site": bool(mine & new["site.keys"]),
                             "same_key_you_middle": bool(mine & new["mitm-in.keys"]), "same_key_middle_site": bool(new["mitm-out.keys"] & new["site.keys"])})
            log = site.set()
            read = 0
            if c:
                sh("ip netns exec yw_wifi iptables -t nat -F PREROUTING")
                mid.terminate()
                read = mid.stdout.read().count("password")
            res["middle"][k] = {"runs": rounds, "opened": sum(x["opened"] for x in rows), "errors": sorted({x["error"] for x in rows if x["error"]}), "middle_read_password": read,
                                "site_got_password": sum(x["password"] == PASS for x in log), **{q: sum(x[q] for x in rows) for q in rows[0] if q.startswith("same")}}

        # E. 網站那一頭：兩台裝置，一個地址
        res["shared"] = {}
        for ban in ("ip", "who"):
            tally = {"phone_blocked": 0, "laptop_blocked": 0, "addresses_site_saw": set(), "visitors_site_saw": [], "wifi_saw": set(), "isp_saw": set()}
            for r in range(rounds):
                tag = f"{ban}{r}"
                site.set(ban="")
                go("laptop", dir=tag + "L", steps=[{"url": "https://diary.test/"}])
                go("phone", dir=tag + "P", steps=[{"url": "https://diary.test/"}])
                site.set(ban=ban)
                with Tap(d) as tap:
                    go("phone", dir=tag + "P", steps=[{"url": "https://diary.test/"}] + [{"password": "wrong"}] * 5)
                    p = go("phone", dir=tag + "P", steps=[{"url": "https://diary.test/"}])
                    l = go("laptop", dir=tag + "L", steps=[{"url": "https://diary.test/"}])
                log = site.set()
                tally["phone_blocked"] += p["status"] == [403]
                tally["laptop_blocked"] += l["status"] == [403]
                tally["addresses_site_saw"] |= {x["ip"] for x in log}
                tally["visitors_site_saw"].append(len({x["who"] for x in log}))
                for w in ("wifi", "isp"):
                    tally[w + "_saw"] |= set(seen(tap.rows[w])["from"])
                for s in "LP":
                    shutil.rmtree(f"{d}/b{tag}{s}", ignore_errors=True)
            res["shared"]["block_by_" + {"ip": "address", "who": "cookie"}[ban]] = {k: sorted(v) if isinstance(v, set) else v for k, v in tally.items()}

        # D. 只看大小猜頁面：先自己逛過每一頁 5 次，再猜別人開了哪一頁
        rng, res["guess"] = random.Random(7), []
        for count, wobble, padded in ((10, 2000, False), (100, 2000, False), (1000, 2000, False), (10, 2000, True)):
            pages = [round(math.exp(rng.gauss(math.log(60_000), 0.8))) for _ in range(count)]
            site.set(pages=pages, wobble=wobble, pad=max(pages) + wobble if padded else 0)
            order = [(n, True) for n in range(count) for _ in range(5)] + [(rng.randrange(count), False) for _ in range(300)]
            v = Talk(inside("yw_laptop", f"{d}/site", "visits", cwd=d))
            procs.append(v.p)
            size = {}
            for i in range(0, len(order), 500):
                with Tap(d) as tap:
                    ports = [int(v.ask(str(n))) for n, _ in order[i:i + 500]]
                got = {}
                for src, dst, _, sp, dp, seq, data in tap.rows["wifi"]:
                    if src == SITE and data:
                        got.setdefault(dp, {})[seq] = len(data)
                assert len(set(ports)) == len(ports)
                size.update({i + j: sum(got[p].values()) for j, p in enumerate(ports)})
            v.p.stdin.close()
            learn = {}
            for i, (n, train) in enumerate(order):
                if train:
                    learn.setdefault(n, []).append(size[i])
            mean = {n: statistics.mean(x) for n, x in learn.items()}
            right = sum(min(mean, key=lambda m: abs(mean[m] - size[i])) == n for i, (n, train) in enumerate(order) if not train)
            tests = [size[i] for i, (_, t) in enumerate(order) if not t]
            res["guess"].append({"pages": count, "wobble_bytes": wobble, "padded": padded, "tries": 300, "right": right, "blind_guess_percent": 100 / count,
                                 "page_bytes": [min(pages), round(statistics.median(pages)), max(pages)], "seen_bytes": [min(tests), max(tests)]})
    finally:
        for p in procs:
            p.terminate()
        for ns in NS:
            subprocess.run(["ip", "netns", "del", ns], capture_output=True)
            shutil.rmtree(f"/etc/netns/{ns}", ignore_errors=True)
        shutil.rmtree(d, ignore_errors=True)

    def tally(rows):
        return {k: (sorted({y for x in rows for y in x[k]}) if k == "from" else [min(x[k] for x in rows), max(x[k] for x in rows)] if k == "bytes_back" else sum(x[k] for x in rows)) for k in rows[0]}

    res["views"] = {k: {w: tally(r) for w, r in v.items()} for k, v in res["views"].items()}
    data = {"rounds": rounds, **res, "versions": {"kernel": platform.release(), "python": platform.python_version(), "go": sh("go version").split()[2]}}
    with open(out, "w") as f:
        json.dump(data, f, indent=2, ensure_ascii=False)
        f.write("\n")
    print(json.dumps(data, ensure_ascii=False, indent=1))


if __name__ == "__main__":
    main()
