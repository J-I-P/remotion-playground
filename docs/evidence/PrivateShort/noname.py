#!/usr/bin/env python3
"""PrivateShort 實測：連真的網站時不說網站的名字，會怎樣。

用法：python3 docs/evidence/PrivateShort/noname.py（幾秒鐘，需要網路和 openssl）

只做 TLS 握手，不送任何網頁請求。同一個地址各連 3 次：說 example.com、說另一個網站的名字、什麼都不說。
"""
import json, os, re, socket, subprocess

SITE, OTHER = "example.com", "www.cloudflare.com"
addr = socket.gethostbyname(SITE)


def ask(name):
    cmd = ["openssl", "s_client", "-connect", f"{addr}:443"] + (["-servername", name] if name else ["-noservername"])
    p = subprocess.run(cmd, input="", capture_output=True, text=True, timeout=15)
    pem = re.search(r"-----BEGIN CERTIFICATE-----.*?-----END CERTIFICATE-----", p.stdout, re.S)
    cert = pem and subprocess.run(["openssl", "x509", "-noout", "-subject", "-nameopt", "multiline"], input=pem.group(), capture_output=True, text=True).stdout
    cn = cert and re.search(r"commonName\s*=\s*(.+)", cert)
    alert = re.search(r"alert ([a-z ]+)", p.stderr)
    return {"said": name, "certificate_for": cn.group(1).strip() if cn else None, "refused": alert.group(1).strip() if alert else None}


out = {"openssl": subprocess.run(["openssl", "version"], capture_output=True, text=True).stdout.strip(),
       "address_of": SITE, "runs": [ask(n) for n in (SITE, OTHER, None) for _ in range(3)]}
with open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "noname.json"), "w") as f:
    json.dump(out, f, indent=1)
    f.write("\n")
print(json.dumps(out, indent=1))
