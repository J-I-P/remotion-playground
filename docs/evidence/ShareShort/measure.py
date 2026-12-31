#!/usr/bin/env python3
"""ShareShort 實測：信寄出前的地址，和外面收到時的地址，一不一樣。

用法：python3 docs/evidence/ShareShort/measure.py（幾秒鐘，需要網路）

用 3 個新的連線，各問 2 個公開的 STUN 伺服器「你看到我從哪裡寄來」。只記有沒有變，不記地址本身。
"""
import ipaddress, json, os, socket, struct

SERVERS=[("stun.l.google.com",19302),("stun.cloudflare.com",3478)]
def ask(s,srv):
    a=(socket.getaddrinfo(srv[0],srv[1],socket.AF_INET)[0][4]); t=os.urandom(12)
    for _ in range(3):
        s.sendto(struct.pack("!HHI",1,0,0x2112A442)+t,a)
        try: d,_a=s.recvfrom(2048)
        except socket.timeout: continue
        i=20
        while i<len(d):
            k,l=struct.unpack("!HH",d[i:i+4])
            if k==0x20:
                p=struct.unpack("!H",d[i+6:i+8])[0]^0x2112; ip=struct.unpack("!I",d[i+8:i+12])[0]^0x2112A442
                return str(ipaddress.ip_address(ip)),p
            i+=4+l+(-l%4)
out=[];outside=set()
for n in range(3):
    c=socket.socket(socket.AF_INET,socket.SOCK_DGRAM);c.connect(("192.0.2.1",9));local=c.getsockname()[0];c.close()
    s=socket.socket(socket.AF_INET,socket.SOCK_DGRAM);s.bind(("",0));s.settimeout(2);lp=s.getsockname()[1]
    r=[ask(s,x) for x in SERVERS]
    outside|={x[0] for x in r if x}
    out.append({"local_is_private":ipaddress.ip_address(local).is_private,"local_port":lp,"seen":[x and {"address_changed":x[0]!=local,"seen_is_private":ipaddress.ip_address(x[0]).is_private,"port":x[1],"port_changed":x[1]!=lp} for x in r]})
res = {"runs": out, "different_outside_addresses": len(outside)}
with open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "result.json"), "w") as f:
    json.dump(res, f, indent=1)
    f.write("\n")
print(json.dumps(res, indent=1))
