// Six "photos" over one QUIC connection, built on macOS's own Network framework (no download, no root).
// mode one: all photos share one stream, their pieces take turns. mode own: each photo has its own stream.
// Both modes send the same pieces in the same order at the same times.
// usage: quic_photos <one|own> <identity.p12> <server port> <relay port> <pieces per photo> <out.csv>
import Foundation
import Network
import Security

setvbuf(stdout, nil, _IONBF, 0)
let a = CommandLine.arguments
let own = a[1] == "own"
let p12 = try! Data(contentsOf: URL(fileURLWithPath: a[2]))
let serverPort = NWEndpoint.Port(a[3])!, relayPort = NWEndpoint.Port(a[4])!, pieces = Int(a[5])!, out = a[6]
let photos = 6, size = 1000, everyMs = 30, streams = own ? photos : 1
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

var sent = [Int: Double](), got = [Int: Double]()          // key: photo * 1000 + piece

// ---- server: waits until every stream has asked, then sends one piece every 30 ms (slow enough that QUIC never has to hold a piece back)
let so = NWProtocolQUIC.Options(alpn: ["ypinlab"])
so.direction = .bidirectional
so.initialMaxStreamsBidirectional = 16
sec_protocol_options_set_local_identity(so.securityProtocolOptions, identity())
let listener = try! NWListener(using: NWParameters(quic: so), on: serverPort)
var asked = [Int: NWConnection](), timer: DispatchSourceTimer?
func serve() {
  var n = 0
  timer = DispatchSource.makeTimerSource(queue: q)
  timer!.schedule(deadline: .now() + 0.2, repeating: .milliseconds(everyMs), leeway: .nanoseconds(0))
  timer!.setEventHandler {
    if n == photos * pieces { timer!.cancel(); q.asyncAfter(deadline: .now() + 1.2) { finish() }; return }
    let photo = n % photos, piece = n / photos
    var d = Data(count: size)
    d[0] = UInt8(photo); d[1] = UInt8(piece)
    sent[photo * 1000 + piece] = now()
    asked[own ? photo : 0]!.send(content: d, completion: .contentProcessed { _ in })
    n += 1
  }
  timer!.resume()
}
listener.newConnectionHandler = { c in
  c.start(queue: q)
  c.receive(minimumIncompleteLength: 1, maximumLength: 1) { d, _, _, _ in
    guard let d, let k = d.first else { return }
    asked[Int(k)] = c
    if asked.count == streams { serve() }
  }
}
listener.start(queue: q)

// ---- client: one connection, one stream or six
let co = NWProtocolQUIC.Options(alpn: ["ypinlab"])
co.direction = .bidirectional
sec_protocol_options_set_verify_block(co.securityProtocolOptions, { _, _, done in done(true) }, q)  // self-signed, loopback only
let group = NWConnectionGroup(with: NWMultiplexGroup(to: .hostPort(host: "127.0.0.1", port: relayPort)), using: NWParameters(quic: co))
group.newConnectionHandler = { $0.cancel() }
var open = [NWConnection]()
func read(_ c: NWConnection) {
  c.receive(minimumIncompleteLength: size, maximumLength: size) { d, _, _, e in     // the reader only ever sees bytes in order
    if let d, d.count == size { got[Int(d[d.startIndex]) * 1000 + Int(d[d.startIndex + 1])] = now(); read(c) }
  }
}
group.stateUpdateHandler = { s in
  if case .ready = s {
    for k in 0..<streams {
      let c = NWConnection(from: group)!
      open.append(c)
      c.start(queue: q)
      c.send(content: Data([UInt8(k)]), completion: .contentProcessed { _ in })
      read(c)
    }
  }
}
func finish() {
  var s = "n,photo,piece,sent,read\n"
  for n in 0..<photos * pieces {
    let k = n % photos * 1000 + n / photos
    s += "\(n + 1),\(n % photos + 1),\(n / photos + 1),\(sent[k]!),\(got[k].map { "\($0)" } ?? "")\n"
  }
  try! s.write(toFile: out, atomically: true, encoding: .utf8)
  print("{\"streams\": \(streams), \"sent\": \(sent.count), \"read\": \(got.count)}")
  exit(0)
}
q.asyncAfter(deadline: .now() + 0.3) { group.start(queue: q) }
q.asyncAfter(deadline: .now() + 25) { print("{\"error\": \"timeout\", \"asked\": \(asked.count)}"); exit(1) }
dispatchMain()
