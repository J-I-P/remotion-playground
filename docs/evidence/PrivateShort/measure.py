#!/usr/bin/env python3
"""PrivateShort 實測：無痕模式連網站時，路上的人看得到什麼。

用法：CHROME=<Chrome 執行檔路徑> python3 docs/evidence/PrivateShort/measure.py（約半分鐘，也需要 openssl）

全部在同一台電腦上：Chrome →「路上的人」（照原樣轉送，順便記下經過的位元組）→ 測試網站（HTTPS）。
再從記下的位元組裡找網站名字、頁面路徑和頁面內容。用全新的暫存設定檔，不碰平常的 Chrome。
"""
import json, os, socket, ssl, subprocess, tempfile, threading

CHROME = os.environ["CHROME"]
NAME, PATH, BODY = "shop.example.test", "/secret-gift-page", "THIS-IS-THE-PAGE-TEXT"
HERE = os.path.dirname(os.path.abspath(__file__))


def serve(ctx, sock, seen):
    def one(c):
        try:
            with ctx.wrap_socket(c, server_side=True) as t:
                req = t.recv(65536).decode("latin1")
                seen.append(req.split("\r\n")[0])
                b = f"<title>x</title>{BODY}".encode()
                t.sendall(b"HTTP/1.1 200 OK\r\nContent-Type: text/html\r\nConnection: close\r\nContent-Length: %d\r\n\r\n" % len(b) + b)
        except OSError:
            pass
    while True:
        try:
            c, _ = sock.accept()
        except OSError:
            return
        threading.Thread(target=one, args=(c,), daemon=True).start()


def relay(sock, port, log):
    def pump(a, b, way):
        try:
            while d := a.recv(65536):
                log.append((way, d))
                b.sendall(d)
        except OSError:
            pass
        try:
            b.shutdown(socket.SHUT_WR)
        except OSError:
            pass
    while True:
        try:
            c, _ = sock.accept()
        except OSError:
            return
        up = socket.create_connection(("127.0.0.1", port))
        threading.Thread(target=pump, args=(c, up, "out"), daemon=True).start()
        threading.Thread(target=pump, args=(up, c, "in"), daemon=True).start()


def run(tmp, incognito, n):
    ctx = ssl.SSLContext(ssl.PROTOCOL_TLS_SERVER)
    ctx.load_cert_chain(f"{tmp}/c.pem", f"{tmp}/k.pem")
    site, mid = socket.create_server(("127.0.0.1", 0)), socket.create_server(("127.0.0.1", 0))
    seen, log = [], []
    threading.Thread(target=serve, args=(ctx, site, seen), daemon=True).start()
    threading.Thread(target=relay, args=(mid, site.getsockname()[1], log), daemon=True).start()
    port = mid.getsockname()[1]
    cmd = [CHROME, "--headless=new", f"--user-data-dir={tmp}/p{n}", "--no-first-run", "--disable-background-networking",
           "--ignore-certificate-errors", f"--host-resolver-rules=MAP {NAME} 127.0.0.1", "--dump-dom"]
    if incognito:
        cmd.append("--incognito")
    dom = subprocess.run(cmd + [f"https://{NAME}:{port}{PATH}"], capture_output=True, text=True, timeout=40).stdout
    site.close(), mid.close()
    wire = b"".join(d for _, d in log)
    first = next((d for w, d in log if w == "out"), b"")
    return {"incognito": incognito, "page_loaded": BODY in dom, "site_got_request": any(PATH in s for s in seen),
            "name_in_first_message": NAME.encode() in first, "path_on_the_wire": PATH.encode() in wire,
            "page_text_on_the_wire": BODY.encode() in wire, "bytes_seen": len(wire)}


with tempfile.TemporaryDirectory() as tmp:
    subprocess.run(["openssl", "req", "-x509", "-newkey", "rsa:2048", "-nodes", "-days", "2", "-subj", "/CN=test",
                    "-keyout", f"{tmp}/k.pem", "-out", f"{tmp}/c.pem"], check=True, capture_output=True)
    version = subprocess.run([CHROME, "--version"], capture_output=True, text=True).stdout.strip()
    out = {"chrome": version, "runs": [run(tmp, i, n) for n, i in enumerate([True, True, True, False])]}
with open(f"{HERE}/result.json", "w") as f:
    json.dump(out, f, indent=1)
    f.write("\n")
print(json.dumps(out, indent=1))
