// QUIC echo pair built on macOS's own Network framework (no download, no root).
// Server: echoes every byte. Client: one QUIC connection, one 8-byte numbered message every 20 ms.
// usage: quic_echo <identity.p12> <server port> <relay port> <count> <out.csv>
import Foundation
import Network
import Security

setvbuf(stdout, nil, _IONBF, 0)
let a = CommandLine.arguments
let p12 = try! Data(contentsOf: URL(fileURLWithPath: a[1]))
let serverPort = NWEndpoint.Port(a[2])!, relayPort = NWEndpoint.Port(a[3])!, count = Int(a[4])!, out = a[5]
let q = DispatchQueue(label: "quic")
func now() -> Double { Double(DispatchTime.now().uptimeNanoseconds) / 1e9 }

func identity() -> sec_identity_t {
  var items: CFArray?
  // Memory only: the throw-away test certificate never enters the keychain.
  let opt = [kSecImportExportPassphrase as String: "test", kSecImportToMemoryOnly as String: true] as CFDictionary
  let st = SecPKCS12Import(p12 as CFData, opt, &items)
  guard st == errSecSuccess, let first = (items as? [[String: Any]])?.first else { fatalError("p12 \(st)") }
  return sec_identity_create(first[kSecImportItemIdentity as String] as! SecIdentity)!
}

let so = NWProtocolQUIC.Options(alpn: ["ypinlab"])
so.direction = .bidirectional
sec_protocol_options_set_local_identity(so.securityProtocolOptions, identity())
let listener = try! NWListener(using: NWParameters(quic: so), on: serverPort)
var accepted = 0
func echo(_ c: NWConnection) {
  c.receive(minimumIncompleteLength: 1, maximumLength: 65536) { d, _, _, e in
    if let d, !d.isEmpty { c.send(content: d, completion: .contentProcessed { _ in }) }
    if e == nil { echo(c) }
  }
}
listener.newConnectionHandler = { c in accepted += 1; c.start(queue: q); echo(c) }
listener.start(queue: q)

let co = NWProtocolQUIC.Options(alpn: ["ypinlab"])
co.direction = .bidirectional
sec_protocol_options_set_verify_block(co.securityProtocolOptions, { _, _, done in done(true) }, q)  // self-signed, loopback only
let client = NWConnection(host: "127.0.0.1", port: relayPort, using: NWParameters(quic: co))
var sent = [Double](), got = [Double](), buf = Data(), states = [String]()
func read() {
  client.receive(minimumIncompleteLength: 1, maximumLength: 65536) { d, _, _, e in
    if let d { buf.append(d); while buf.count >= 8 { buf.removeFirst(8); got.append(now()) } }
    if e == nil { read() }
  }
}
var timer: DispatchSourceTimer?
func finish() {
  var s = "n,sent,back,rtt_ms\n"
  for i in 0..<sent.count { s += "\(i + 1),\(sent[i]),\(i < got.count ? "\(got[i])" : ""),\(i < got.count ? String(format: "%.1f", (got[i] - sent[i]) * 1000) : "")\n" }
  try! s.write(toFile: out, atomically: true, encoding: .utf8)
  print("{\"accepted\": \(accepted), \"sent\": \(sent.count), \"back\": \(got.count), \"states\": \"\(states.joined(separator: " "))\"}")
  exit(0)
}
client.stateUpdateHandler = { s in
  states.append("\(s)".components(separatedBy: "(")[0])
  if case .ready = s, timer == nil {
    read()
    timer = DispatchSource.makeTimerSource(queue: q)
    timer!.schedule(deadline: .now(), repeating: .milliseconds(20), leeway: .nanoseconds(0))
    timer!.setEventHandler {
      if sent.count == count { timer!.cancel(); q.asyncAfter(deadline: .now() + 1.5) { finish() }; return }
      var n = UInt64(sent.count + 1).bigEndian
      sent.append(now())
      client.send(content: Data(bytes: &n, count: 8), completion: .contentProcessed { _ in })
    }
    timer!.resume()
  }
}
q.asyncAfter(deadline: .now() + 0.3) { client.start(queue: q) }
q.asyncAfter(deadline: .now() + 30) { print("{\"error\": \"timeout\"}"); exit(1) }
dispatchMain()
