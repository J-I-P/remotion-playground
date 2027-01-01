// WhoSeesLong 實測用的三個角色，由 run_experiment.py 啟動：
//
//	site   網站（80 不加密、443 加密，可開 ECH）、查詢伺服器（53 不加密、443 加密的 DoH）
//	mitm   站在 Wi-Fi 裡的中間人：分別和兩邊做鑰匙，再把內容轉過去
//	visits 大量打開頁面，給「只看大小猜頁面」用
//
// 只用 Go 標準函式庫。
package main

import (
	"bufio"
	"bytes"
	"crypto/ecdh"
	"crypto/rand"
	"crypto/tls"
	"crypto/x509"
	"encoding/base64"
	"encoding/binary"
	"encoding/json"
	"fmt"
	"io"
	"log"
	mrand "math/rand"
	"net"
	"net/http"
	"os"
	"strconv"
	"strings"
	"sync"
	"time"
)

const (
	siteIP = "198.51.100.10"
	dnsIP  = "198.51.100.53"
	cover  = "public.test" // ECH 露在外面的名字
)

func must(err error) {
	if err != nil {
		log.Fatal(err)
	}
}
func cert(name string) tls.Certificate {
	c, err := tls.LoadX509KeyPair(name+".crt", name+".key")
	must(err)
	return c
}
func keylog(name string) io.Writer {
	f, err := os.OpenFile(name, os.O_CREATE|os.O_APPEND|os.O_WRONLY, 0o600)
	must(err)
	return f
}

// ---- ECH 設定（RFC 9849 第 4 節）----
func echConfig() (list []byte, key tls.EncryptedClientHelloKey) {
	k, err := ecdh.X25519().GenerateKey(rand.Reader)
	must(err)
	p16 := func(b []byte, v int) []byte { return binary.BigEndian.AppendUint16(b, uint16(v)) }
	pub := k.PublicKey().Bytes()
	body := []byte{1}        // config_id
	body = p16(body, 0x0020) // DHKEM(X25519, HKDF-SHA256)
	body = append(p16(body, len(pub)), pub...)
	body = p16(body, 4)         // 一組加密方式
	body = p16(p16(body, 1), 1) // HKDF-SHA256、AES-128-GCM
	body = append(body, 0, byte(len(cover)))
	body = p16(append(body, cover...), 0)
	cfg := append(p16(p16(nil, 0xfe0d), len(body)), body...)
	return append(p16(nil, len(cfg)), cfg...), tls.EncryptedClientHelloKey{Config: cfg, PrivateKey: k.Bytes()}
}

// ---- 網站 ----
type state struct {
	sync.Mutex
	ech    bool
	ban    string // "" 不擋、"ip" 擋地址、"who" 擋登入的人
	wrong  map[string]int
	pages  []int // 每一頁的大小
	wobble int   // 每次打開，內容多出 0 到 wobble 個位元組
	pad    int   // 補到這麼大
}

var st = state{wrong: map[string]int{}}
var echList []byte
var out = json.NewEncoder(os.Stdout)

func siteHandler(w http.ResponseWriter, r *http.Request) {
	st.Lock()
	defer st.Unlock()
	if strings.HasPrefix(r.URL.Path, "/p/") {
		n, _ := strconv.Atoi(r.URL.Path[3:])
		size := st.pages[n]
		if st.wobble > 0 {
			size += mrand.Intn(st.wobble + 1)
		}
		size = max(size, st.pad)
		w.Header().Set("Content-Length", strconv.Itoa(size))
		w.Write(bytes.Repeat([]byte("x"), size))
		return
	}
	if r.URL.Path == "/favicon.ico" {
		w.WriteHeader(404)
		return
	}
	ip, _, _ := net.SplitHostPort(r.RemoteAddr)
	r.ParseForm()
	c, _ := r.Cookie("who")
	who := ""
	if c != nil {
		who = c.Value
	} else {
		who = fmt.Sprintf("visitor-%d", mrand.Intn(1e9))
		http.SetCookie(w, &http.Cookie{Name: "who", Value: who, Path: "/", MaxAge: 86400})
	}
	key := map[string]string{"ip": ip, "who": who}[st.ban]
	banned := st.ban != "" && st.wrong[key] >= 5
	pass := r.PostForm.Get("password")
	if pass == "wrong" && st.ban != "" {
		st.wrong[key]++
	}
	out.Encode(map[string]any{"ip": ip, "host": r.Host, "path": r.URL.RequestURI(), "password": pass, "note": r.PostForm.Get("note"),
		"ua": r.UserAgent(), "who": who, "returning": c != nil, "tls": r.TLS != nil, "banned": banned, "ech": r.TLS != nil && r.TLS.ECHAccepted})
	if banned {
		w.WriteHeader(403)
		fmt.Fprint(w, "blocked")
		return
	}
	w.Header().Set("Content-Type", "text/html; charset=utf-8")
	fmt.Fprint(w, `<!doctype html><title>ok</title><link rel=icon href=data:,><form method=post action=/login><input name=password type=password><input name=note><button>go</button></form>`)
}

// 查詢伺服器：A 和 HTTPS 兩種紀錄
func answer(q []byte) []byte {
	i := 12
	var labels []string
	for q[i] != 0 {
		n := int(q[i])
		labels = append(labels, string(q[i+1:i+1+n]))
		i += n + 1
	}
	end := i + 5
	kind := binary.BigEndian.Uint16(q[i+1:])
	name := strings.Join(labels, ".")
	known := name == "diary.test" || name == "dairy.test" || name == cover
	var rd []byte
	st.Lock()
	ech := st.ech
	st.Unlock()
	switch {
	case kind == 1 && known:
		rd = net.ParseIP(siteIP).To4()
	case kind == 65 && name == "diary.test" && ech:
		rd = []byte{0, 1, 0} // 優先序 1，目標是自己
		rd = append(rd, 0, 5)
		rd = binary.BigEndian.AppendUint16(rd, uint16(len(echList)))
		rd = append(rd, echList...)
	}
	flags, count := uint16(0x8180), byte(0)
	if rd != nil {
		count = 1
	}
	res := append([]byte{q[0], q[1], byte(flags >> 8), byte(flags), 0, 1, 0, count, 0, 0, 0, 0}, q[12:end]...)
	if rd != nil {
		res = append(res, 0xc0, 12, byte(kind>>8), byte(kind), 0, 1, 0, 0, 0, 60)
		res = binary.BigEndian.AppendUint16(res, uint16(len(rd)))
		res = append(res, rd...)
	}
	return res
}

func site() {
	var key tls.EncryptedClientHelloKey
	echList, key = echConfig()
	go func() { // 不加密的查詢
		c, err := net.ListenPacket("udp4", dnsIP+":53")
		must(err)
		b := make([]byte, 4096)
		for {
			n, a, err := c.ReadFrom(b)
			if err == nil {
				c.WriteTo(answer(b[:n]), a)
			}
		}
	}()
	quiet := log.New(io.Discard, "", 0)
	doh := http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		q, _ := io.ReadAll(r.Body)
		if v := r.URL.Query().Get("dns"); v != "" {
			q, _ = base64.RawURLEncoding.DecodeString(v)
		}
		w.Header().Set("Content-Type", "application/dns-message")
		w.Write(answer(q))
	})
	go func() {
		s := &http.Server{Addr: dnsIP + ":443", Handler: doh, ErrorLog: quiet, TLSConfig: &tls.Config{Certificates: []tls.Certificate{cert("dns")}}}
		must(s.ListenAndServeTLS("", ""))
	}()
	h := http.HandlerFunc(siteHandler)
	go func() { must((&http.Server{Addr: siteIP + ":80", Handler: h, ErrorLog: quiet}).ListenAndServe()) }()
	go func() {
		cfg := &tls.Config{Certificates: []tls.Certificate{cert("diary"), cert("dairy"), cert("public")}, KeyLogWriter: keylog("site.keys"),
			EncryptedClientHelloKeys: []tls.EncryptedClientHelloKey{key}, NextProtos: []string{"http/1.1"}, SessionTicketsDisabled: true}
		must((&http.Server{Addr: siteIP + ":443", Handler: h, ErrorLog: quiet, TLSConfig: cfg}).ListenAndServeTLS("", ""))
	}()
	time.Sleep(300 * time.Millisecond)
	fmt.Println(`{"ready":true}`)
	in := bufio.NewScanner(os.Stdin)
	in.Buffer(nil, 1<<20)
	for in.Scan() {
		var c struct {
			Ech         bool
			Ban         string
			Pages       []int
			Wobble, Pad int
		}
		must(json.Unmarshal(in.Bytes(), &c))
		st.Lock()
		st.ech, st.ban, st.pages, st.wobble, st.pad, st.wrong = c.Ech, c.Ban, c.Pages, c.Wobble, c.Pad, map[string]int{}
		out.Encode(map[string]bool{"set": true})
		st.Unlock()
	}
}

// ---- 中間人：argv = 憑證名字 ----
func mitm(name string) {
	pool := x509.NewCertPool()
	pem, err := os.ReadFile("ca.crt")
	must(err)
	pool.AppendCertsFromPEM(pem)
	l, err := tls.Listen("tcp4", ":8443", &tls.Config{Certificates: []tls.Certificate{cert(name)}, KeyLogWriter: keylog("mitm-in.keys"), NextProtos: []string{"http/1.1"}, SessionTicketsDisabled: true})
	must(err)
	fmt.Println(`{"ready":true}`)
	for {
		c, err := l.Accept()
		if err != nil {
			continue
		}
		go func() {
			defer c.Close()
			if c.(*tls.Conn).Handshake() != nil {
				return
			}
			up, err := tls.Dial("tcp4", siteIP+":443", &tls.Config{ServerName: "diary.test", RootCAs: pool, KeyLogWriter: keylog("mitm-out.keys"), NextProtos: []string{"http/1.1"}})
			if err != nil {
				return
			}
			defer up.Close()
			go io.Copy(c, up)
			b := make([]byte, 65536)
			for {
				n, err := c.Read(b)
				if bytes.Contains(b[:n], []byte("test-pass-0000")) {
					fmt.Println(`{"read":"password"}`)
				}
				up.Write(b[:n])
				if err != nil {
					return
				}
			}
		}()
	}
}

// ---- 會藏名字的小程式：argv = 查地址要不要加密、第一封信要不要藏名字 ----
func hide(doh, ech bool) {
	pool := x509.NewCertPool()
	pem, _ := os.ReadFile("ca.crt")
	pool.AppendCertsFromPEM(pem)
	ask := func(kind byte) []byte { // 回傳答案裡的內容
		q := append([]byte{0, 1, 1, 0, 0, 1, 0, 0, 0, 0, 0, 0}, "\x05diary\x04test\x00\x00"...)
		q = append(q, kind, 0, 1)
		var r []byte
		if doh {
			c := &http.Client{Transport: &http.Transport{TLSClientConfig: &tls.Config{RootCAs: pool}, DisableKeepAlives: true}}
			res, err := c.Post("https://"+dnsIP+"/dns-query", "application/dns-message", bytes.NewReader(q))
			must(err)
			r, _ = io.ReadAll(res.Body)
		} else {
			c, err := net.Dial("udp4", dnsIP+":53")
			must(err)
			c.Write(q)
			r = make([]byte, 4096)
			n, err := c.Read(r)
			must(err)
			r = r[:n]
		}
		if r[7] == 0 {
			return nil
		}
		return r[len(q)+12:]
	}
	cfg := &tls.Config{ServerName: "diary.test", RootCAs: pool, NextProtos: []string{"http/1.1"}}
	ip := net.IP(ask(1))
	if ech {
		cfg.EncryptedClientHelloConfigList = ask(65)[7:]
	}
	c, err := tls.Dial("tcp4", ip.String()+":443", cfg)
	must(err)
	body := "password=test-pass-0000&note=cannot-sleep-again"
	fmt.Fprintf(c, "GET /mood/sleepless HTTP/1.1\r\nHost: diary.test\r\n\r\nPOST /login HTTP/1.1\r\nHost: diary.test\r\nContent-Type: application/x-www-form-urlencoded\r\nContent-Length: %d\r\nConnection: close\r\n\r\n%s", len(body), body)
	io.Copy(io.Discard, c)
}

// ---- 依序打開 stdin 給的頁面，每次都是新的連線 ----
func visits() {
	pool := x509.NewCertPool()
	pem, _ := os.ReadFile("ca.crt")
	pool.AppendCertsFromPEM(pem)
	in := bufio.NewScanner(os.Stdin)
	in.Buffer(nil, 1<<20)
	for in.Scan() {
		c, err := tls.Dial("tcp4", siteIP+":443", &tls.Config{ServerName: "diary.test", RootCAs: pool})
		must(err)
		fmt.Fprintf(c, "GET /p/%s HTTP/1.1\r\nHost: diary.test\r\nConnection: close\r\n\r\n", in.Text())
		io.Copy(io.Discard, c)
		fmt.Println(c.LocalAddr().(*net.TCPAddr).Port)
		c.Close()
	}
}

func main() {
	switch os.Args[1] {
	case "site":
		site()
	case "mitm":
		mitm(os.Args[2])
	case "hide":
		hide(os.Args[2] == "1", os.Args[3] == "1")
	case "visits":
		visits()
	}
}
