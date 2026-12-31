// The harbour and its captain as one signed distance field. A field has no
// seams: fingers grow out of the palm and the limbs bend at any pose, which a
// pile of separate meshes can't do. Two passes: paint the scene, then turn it
// into watercolor (brush dabs, pooled pigment at the edges, paper).
export const VERT = /* glsl */ `
  out vec2 vUv;
  void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`;

const NOISE = /* glsl */ `
  float hash(vec3 p) { p = fract(p * vec3(.1031, .1030, .0973)); p += dot(p, p.yxz + 33.33); return fract((p.x + p.y) * p.z); }
  float vnoise(vec3 p) {
    vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
    return mix(mix(mix(hash(i), hash(i + vec3(1,0,0)), f.x), mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),
               mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x), mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y), f.z);
  }
  float fbm(vec3 p) { return .5 * vnoise(p) + .25 * vnoise(p * 2.03 + 7.1) + .125 * vnoise(p * 4.1 + 3.3) + .0625 * vnoise(p * 8.2 + 1.7); }
`;

export const SCENE = /* glsl */ `
  precision highp float;
  in vec2 vUv;
  layout(location = 0) out vec4 oColor; // rgb + part id
  layout(location = 1) out vec4 oGeo;   // normal + distance
  uniform vec3 uCam; uniform mat3 uView; uniform float uTan, uAspect, uTime;
  uniform vec3 uBody; uniform mat3 uBodyRot; uniform float uSquash; uniform mat3 uHatRot; uniform float uHatLift;
  uniform vec3 uSh[2], uEl[2], uWr[2]; uniform mat3 uHand[2]; uniform vec2 uCurl[2]; // curl, spread
  uniform vec3 uHip[2], uAnk[2]; uniform mat3 uFoot[2];
  uniform vec4 uFace; // blink, mouth open, smile, brow
  uniform vec2 uLook;
  uniform vec3 uBoat;
  const vec3 L = normalize(vec3(-.55, .85, .6));
  ${NOISE}

  float smin(float a, float b, float k) { float h = max(k - abs(a - b), 0.) / k; return min(a, b) - h * h * k * .25; }
  float smax(float a, float b, float k) { return -smin(-a, -b, k); }
  float ell(vec3 p, vec3 r) { float k0 = length(p / r), k1 = length(p / (r * r)); return k0 * (k0 - 1.) / k1; }
  float box(vec3 p, vec3 b, float r) { vec3 q = abs(p) - b + r; return length(max(q, 0.)) + min(max(q.x, max(q.y, q.z)), 0.) - r; }
  float cap(vec3 p, vec3 a, vec3 b, float r1, float r2) {
    vec3 pa = p - a, ba = b - a; float h = clamp(dot(pa, ba) / dot(ba, ba), 0., 1.);
    return length(pa - ba * h) - mix(r1, r2, h);
  }
  float cyl(vec3 p, float r, float h, float e) { vec2 d = abs(vec2(length(p.xz), p.y)) - vec2(r, h) + e; return min(max(d.x, d.y), 0.) + length(max(d, 0.)) - e; }
  float cone(vec3 p, float h, float r1, float r2) {
    vec2 q = vec2(length(p.xz), p.y), k1 = vec2(r2, h), k2 = vec2(r2 - r1, 2. * h);
    vec2 ca = vec2(q.x - min(q.x, q.y < 0. ? r1 : r2), abs(q.y) - h);
    vec2 cb = q - k1 + k2 * clamp(dot(k1 - q, k2) / dot(k2, k2), 0., 1.);
    float s = (cb.x < 0. && ca.y < 0.) ? -1. : 1.;
    return s * sqrt(min(dot(ca, ca), dot(cb, cb)));
  }

  // +x runs along the fingers, +y comes out of the palm, +z is the thumb side.
  float hand(vec3 p, float curl, float spread) {
    float bound = length(p - vec3(.17, .03, 0.)) - .42;
    if (bound > .25) return bound;
    float palm = ell(p - vec3(.1, -.005, -.005), vec3(.155, .082, .142));
    palm = smin(palm, box(p - vec3(.14, -.01, -.008), vec3(.095, .062, .135), .06), .05);
    float fingers = 1e3;
    for (int i = 0; i < 4; i++) {
      float fi = float(i) - 1.5;
      float len = i == 0 ? .078 : i == 1 ? .1 : i == 2 ? .106 : .094;
      float yaw = fi * spread, c = curl * (1. + .06 * (1.5 - fi));
      float a1 = c * 1.45 + .06, a2 = c * 3.0 + .14;
      vec3 out0 = vec3(cos(yaw), 0., sin(yaw));
      vec3 a = vec3(.205 - .012 * fi * fi, -.012, fi * .069 - .006);
      vec3 b = a + (out0 * cos(a1) + vec3(0,1,0) * sin(a1)) * len;
      vec3 e = b + (out0 * cos(a2) + vec3(0,1,0) * sin(a2)) * len * .95;
      float r = (i == 0 ? .038 : .043) + .011 * smoothstep(.45, .8, curl);
      fingers = smin(fingers, smin(cap(p, a, b, r + .004, r), cap(p, b, e, r, r - .003), .012), .014);
    }
    float d = smin(palm, fingers, .035);
    // The hollow of the palm, then the ball of the thumb beside it.
    d = smax(d, -(length(p - vec3(.15, .17, -.01)) - .128), .05);
    vec3 t0 = vec3(.03, .012, .095);
    vec3 t1 = mix(vec3(.115, .075, .185), vec3(.15, .115, .115), curl);
    vec3 t2 = mix(vec3(.185, .12, .235), vec3(.235, .15, .03), curl);
    d = smin(d, smin(cap(p, t0, t1, .062, .05), cap(p, t1, t2, .05, .044), .02), .035);
    return d;
  }

  vec3 hatSpace(vec3 b) { vec3 q = transpose(uHatRot) * b; q.y -= uHatLift; return q; }
  vec2 opU(vec2 a, vec2 b) { return a.x < b.x ? a : b; }

  vec2 hat(vec3 q) {
    float bd = length(q - vec3(0, .95, .1)) - 1.2;
    if (bd > .3) return vec2(bd, 2.);
    vec3 c = q; c.y -= .13 * c.z + .03 * c.x * c.x; // the front stands up, the sides sag
    float lp = length(c.xz);
    float band = cyl(q - vec3(0, .8, 0), .69, .13, .03);
    float crown = cone(c - vec3(0, 1.02, 0), .16, .64, .86) - .05;
    crown = smin(crown, ell(c - vec3(0, 1.17, 0), vec3(.94, .15, .94)), .05);
    crown += .008 * sin(atan(c.z, c.x) * 9. + 1.) * smoothstep(.4, .9, lp); // soft cloth
    vec2 r = vec2(smin(band, crown, .03), 2.);
    // Peak: a slice of a bent sheet, rounded at the front.
    float rr = length(q.xz), py = .73 - .62 * (rr - .66);
    float peak = max((abs(q.y - py) - .03) * .85, length(vec2(q.x, (q.z - .4) * .98)) - .69);
    peak = smax(peak, .62 - rr, .02);
    peak = max(peak, .06 - q.z) * .9 - .01;
    r = opU(r, vec2(peak, 4.));
    vec2 ring = vec2(length(q.xz) - .705, q.y - .765 + .03 * q.z);
    float cord = max(length(ring) - .034, .02 - q.z);
    cord -= .004 * sin(atan(q.x, q.z) * 60. + ring.y * 60.);
    float knob = min(length(q - vec3(.715, .77, .03)), length(q - vec3(-.715, .77, .03))) - .062;
    r = opU(r, vec2(min(cord, knob), 3.));
    vec3 g = q - vec3(0, 1.12, .945); g.yz = mat2(.99, .139, -.139, .99) * g.yz;
    float badge = cyl(g.xzy, .19, .035, .02);
    badge = max(badge, -max(length(g.xy) - .155, .029 - g.z));
    return opU(r, vec2(badge, 3.5));
  }

  vec2 captain(vec3 p) {
    float bd = length(p - uBody) - 1.75;
    if (bd > .4) return vec2(bd, 1.);
    vec3 b = transpose(uBodyRot) * (p - uBody);
    vec3 s = vec3(1. + uSquash * .5, 1. - uSquash, 1. + uSquash * .5);
    vec2 r = vec2(ell(b, s), 1.);
    r = opU(r, hat(hatSpace(vec3(b.x, b.y + uSquash, b.z))));
    for (int i = 0; i < 2; i++) {
      float upper = cap(p, uSh[i], uEl[i], .185, .175);
      float fore = cap(p, uEl[i], uWr[i], .175, .125);
      float d = smin(upper, fore, .05);
      vec3 h = transpose(uHand[i]) * (p - uWr[i]);
      if (i == 1) h.z = -h.z;
      float sc = 1.32;
      d = smin(d, hand(h / sc, uCurl[i].x, uCurl[i].y) * sc, .06);
      r = opU(r, vec2(d, 1.2 + .1 * float(i)));
      float leg = cap(p, uHip[i], uAnk[i], .19, .165);
      vec3 f = transpose(uFoot[i]) * (p - uAnk[i]);
      float ft = ell(f - vec3(0, -.03, .11), vec3(.215, .16, .3));
      ft = smax(ft, -(f.y + .145), .06);
      leg = smin(leg, ft, .05);
      r = opU(r, vec2(leg, 1.4 + .1 * float(i)));
    }
    return r;
  }

  vec2 crate(vec3 p, vec3 b) {
    float d = box(p, b, .03);
    vec3 a = abs(p) / b;
    float frame = max(min(max(a.x, a.y), min(max(a.y, a.z), max(a.x, a.z))), 0.);
    d += .035 * (1. - smoothstep(.74, .77, frame));
    return vec2(d * .8, 7.);
  }

  vec2 props(vec3 p) {
    vec2 r = vec2(1e3, 0.);
    // Deck boards run away from the camera.
    float id = floor(p.x / .62);
    float lift = (hash(vec3(id, 3., 1.)) - .5) * .02;
    vec3 k = p; k.x = p.x - (id + .5) * .62;
    float deck = box(k - vec3(0, -.1 + lift - .012, 3.), vec3(.297, .1, 5.2 + .12 * hash(vec3(id, 9., 2.))), .025);
    deck = max(deck, -(p.y + .25));
    deck = min(deck, max(p.y + .13, -1.95 - p.z)); // dark boards under the gaps
    r = opU(r, vec2(deck, 5.));
    r = opU(r, vec2(box(p - vec3(0, -.32, -2.05), vec3(60., .16, .1), .02), 5.5));
    vec3 q = p; q.x = mod(p.x + 2.2, 5.2) - 2.6;
    r = opU(r, vec2(cyl(q - vec3(0, -.2, -2.28), .19, 1.0 , .06), 7.5));
    // Bollard with a rope
    vec3 m = p - vec3(2.7, 0, -1.25);
    float bol = smin(cyl(m - vec3(0, .3, 0), .19, .34, .04), ell(m - vec3(0, .68, 0), vec3(.31, .13, .31)), .08);
    bol = smin(bol, cyl(m - vec3(0, .03, 0), .34, .05, .03), .06);
    r = opU(r, vec2(bol, 8.));
    float rope = 1e3;
    for (int i = 0; i < 3; i++) { float fi = float(i); rope = min(rope, length(vec2(length(m.xz) - .235, m.y - .2 - .085 * fi - .03 * m.x)) - .045); }
    vec3 co = p - vec3(1.95, .0, -1.4);
    for (int i = 0; i < 3; i++) { float fi = float(i); rope = min(rope, length(vec2(length(co.xz) - .34 + .03 * fi, co.y - .05 - .085 * fi)) - .05); }
    r = opU(r, vec2(rope, 13.));
    // Crates and a barrel
    vec3 c1 = p - vec3(-3.0, .5, -1.25); c1.xz = mat2(.97, .24, -.24, .97) * c1.xz;
    r = opU(r, crate(c1, vec3(.5)));
    vec3 c2 = p - vec3(-3.05, 1.32, -1.3); c2.xz = mat2(.95, -.31, .31, .95) * c2.xz;
    r = opU(r, crate(c2, vec3(.36, .32, .36)));
    vec3 ba = p - vec3(-4.25, .6, -1.2);
    float bar = max(length(ba.xz) - .44 + .28 * ba.y * ba.y, abs(ba.y) - .6) * .85;
    r = opU(r, vec2(bar, 7.8));
    vec3 lr = p - vec3(-2.62, .42, -.55); lr.yz = mat2(.95, -.31, .31, .95) * lr.yz;
    r = opU(r, vec2(length(vec2(length(lr.xy) - .32, lr.z)) - .1, 10.5));
    return r;
  }

  vec2 far(vec3 p) {
    vec2 r = vec2(1e3, 0.);
    vec3 i = p - vec3(11., -1.3, -34.);
    float bd = length(i - vec3(0, 3., 0)) - 9.;
    if (bd > 1.) r = opU(r, vec2(bd, 11.));
    else {
      float rock = ell(i, vec3(6., 1.7, 3.)) + .35 * (vnoise(i * 1.3) - .5);
      rock = smin(rock, ell(i - vec3(-2.6, 0, .5), vec3(3., 1., 2.)) + .3 * (vnoise(i * 1.7 + 4.) - .5), .5);
      r = opU(r, vec2(rock * .7, 11.));
      vec3 t = i - vec3(.6, 1.2, 0);
      r = opU(r, vec2(cone(t - vec3(0, 2.3, 0), 2.3, .85, .55) * .9, 9.));
      r = opU(r, vec2(cyl(t - vec3(0, 4.7, 0), .82, .1, .04), 10.));
      r = opU(r, vec2(cyl(t - vec3(0, 5.15, 0), .42, .4, .03), 9.7));
      r = opU(r, vec2(cone(t - vec3(0, 5.9, 0), .35, .68, .05), 10.));
      r = opU(r, vec2(box(i - vec3(2.4, 1.6, .3), vec3(.8, .55, .6), .04), 9.));
      vec3 h = i - vec3(2.4, 2.35, .3); 
      r = opU(r, vec2(max(max(abs(h.x) * .55 + h.y - .4, -h.y - .2), abs(h.z) - .75) * .85, 10.));
    }
    vec3 b = p - uBoat; 
    float bb = length(b - vec3(0, 1.4, 0)) - 2.7;
    if (bb > .6) return opU(r, vec2(bb, 12.));
    float roll = .05 * sin(uTime * 1.7); b.xy = mat2(cos(roll), sin(roll), -sin(roll), cos(roll)) * b.xy;
    vec3 hb = b; hb.y -= .1 * hb.x * hb.x;
    float hull = ell(hb - vec3(0, .35, 0), vec3(1.7, .75, .62));
    hull = max(hull, hb.y - .3);
    hull = max(hull, -max(ell(hb - vec3(0, .4, 0), vec3(1.55, .55, .5)), -(hb.y - .15)));
    r = opU(r, vec2(hull * .8, 10.2));
    r = opU(r, vec2(cap(b, vec3(.1, .2, 0), vec3(.1, 3.3, 0), .05, .035), 7.5));
    vec3 s = b - vec3(0, 0, .1); s.z -= .28 * sin(clamp((s.y - .6) / 2.5, 0., 1.) * 3.14) ;
    float sail = max(max(abs(s.z) - .03, .62 - s.y), max(.18 - s.x, (s.x - .18) * .87 + (s.y - 3.15) * .5));
    float jib = max(max(abs(s.z) - .03, .55 - s.y), max(s.x - .02, (-s.x) * .86 + (s.y - 2.6) * .5));
    r = opU(r, vec2(min(sail, jib) * .75, 12.));
    return r;
  }

  vec2 map(vec3 p) { vec2 r = opU(captain(p), props(p)); if (p.z < -5.) r = opU(r, far(p)); else r.x = min(r.x, max(p.z + 5.6, .6)); return r; }
  vec3 normal(vec3 p, float e) {
    vec2 k = vec2(1, -1);
    return normalize(k.xyy * map(p + k.xyy * e).x + k.yyx * map(p + k.yyx * e).x + k.yxy * map(p + k.yxy * e).x + k.xxx * map(p + k.xxx * e).x);
  }
  float shadow(vec3 p, vec3 n) {
    float r = 1., t = .03; p += n * .02;
    for (int i = 0; i < 36; i++) { float d = map(p + L * t).x; r = min(r, 9. * d / t); t += clamp(d, .03, .3); if (r < .01 || t > 6.) break; }
    r = clamp(r, 0., 1.); return r * r * (3. - 2. * r);
  }
  float ao(vec3 p, vec3 n) { float o = 0., s = 1.; for (int i = 1; i < 6; i++) { float h = .055 * float(i); o += (h - map(p + n * h).x) * s; s *= .8; } return clamp(1. - 1.5 * o, 0., 1.); }

  // Overlapping brush dabs: cells of paint, each with its own load of pigment.
  float dabs(vec3 p) {
    p += .35 * vec3(vnoise(p * 1.7), vnoise(p * 1.7 + 9.), vnoise(p * 1.7 + 17.));
    vec3 i = floor(p), f = fract(p); float best = 9., v = 0.;
    for (int x = -1; x <= 1; x++) for (int y = -1; y <= 1; y++) for (int z = -1; z <= 1; z++) {
      vec3 g = vec3(x, y, z), o = vec3(hash(i + g), hash(i + g + 31.), hash(i + g + 57.));
      vec3 r = g + o - f; r *= vec3(1., .8, 1.); float d = dot(r, r);
      if (d < best) { best = d; v = hash(i + g + 91.); }
    }
    return v;
  }
  float sdSeg(vec2 p, vec2 a, vec2 b) { vec2 pa = p - a, ba = b - a; return length(pa - ba * clamp(dot(pa, ba) / dot(ba, ba), 0., 1.)); }

  void face(vec3 b, inout vec3 c, inout float keep) {
    vec3 d = normalize(b); if (d.z < 0.) return;
    vec2 u = vec2(atan(d.x, d.z), asin(d.y));
    float w = .008;
    for (int i = 0; i < 2; i++) {
      float s = i == 0 ? -1. : 1.;
      float bl = length((u - vec2(s * .53, -.09)) / vec2(.14, .1));
      c = mix(c, vec3(.95, .38, .2), .55 * (1. - smoothstep(.55, 1.05, bl + .15 * (vnoise(b * 14.) - .5))));
      vec2 e = u - vec2(s * .285, .15) - uLook * .05;
      float open = max(1. - uFace.x, .1);
      vec2 q = vec2(e.x, (e.y + .02 * uFace.x + (1. - open) * 1.2 * e.x * e.x) / open);
      float eye = length(q / vec2(.071, .115)) - 1.;
      float ink = 1. - smoothstep(-w * 8., w * 8., eye);
      c = mix(c, vec3(.09, .085, .11) + .05 * vnoise(b * 20.), ink); keep = max(keep, ink);
      float hl = length((e - vec2(.022, .05)) / vec2(.019, .027)) - 1.;
      c = mix(c, vec3(1., .98, .93), (1. - smoothstep(-.25, .25, hl)) * step(.5, open));
      vec2 br = u - vec2(s * .3, .355 + uFace.w * .05); br.y += 1.6 * br.x * br.x + s * br.x * .12;
      float bd = sdSeg(br, vec2(-.065, 0), vec2(.065, 0)) - .014;
      c = mix(c, vec3(.62, .22, .04), .85 * (1. - smoothstep(-w, w, bd)));
    }
    // Mouth: a smile line that opens downward.
    vec2 m = u - vec2(0, -.02); float hw = .165;
    float top = -.045 + 1.7 * uFace.z * m.x * m.x;
    float x = clamp(m.x / hw, -1., 1.);
    float depth = uFace.y * .25 * sqrt(max(1. - x * x * x * x, 0.));
    float ins = max(max(m.y - top, top - depth - m.y), abs(m.x) - hw);
    float line = length(vec2(max(abs(m.x) - hw * .97, 0.), m.y - top)) - .013;
    float mouth = 1. - smoothstep(-w, w, min(ins - .008, line));
    vec3 mc = vec3(.3, .075, .05);
    float tg = length((m - vec2(.0, top - uFace.y * .25)) / vec2(.105, .11 * uFace.y + .001)) - 1.;
    mc = mix(mc, vec3(.93, .33, .2), 1. - smoothstep(-.15, .1, tg));
    c = mix(c, mc, mouth); keep = max(keep, mouth);
  }

  vec3 paint(vec3 dark, vec3 mid, vec3 light, float v) { return v < .5 ? mix(dark, mid, smoothstep(0., .5, v)) : mix(mid, light, smoothstep(.5, 1., v)); }

  vec3 sky(vec3 rd) {
    float h = rd.y; vec3 q = vec3(rd.x * 3.2, h * 8., 1.);
    float wash = fbm(q * vec3(1., .7, 1.) + 3.), cl = fbm(q * vec3(1.1, 1.8, 1.) + vec3(uTime * .012, 0., 5.));
    vec3 c = mix(vec3(.985, .93, .82), vec3(.56, .76, .86), smoothstep(-.02, .34, h + .22 * (wash - .45)));
    c = mix(c, vec3(.995, .97, .91), .85 * smoothstep(.45, .56, cl) * smoothstep(-.02, .06, h));
    c = mix(c, vec3(.75, .8, .85), .3 * smoothstep(.53, .62, cl) * smoothstep(-.02, .06, h));
    float hill = .012 + .035 * vnoise(vec3(rd.x * 7. + 2., 0., 4.)) + .008 * vnoise(vec3(rd.x * 30., 0., 4.));
    c = mix(c, vec3(.62, .73, .78) + .08 * (wash - .5), (1. - smoothstep(hill - .003, hill + .001, h)) * .8);
    return c;
  }

  void main() {
    vec2 ndc = (vUv * 2. - 1.) * vec2(uAspect, 1.) * uTan;
    vec3 rd = normalize(uView * vec3(ndc, -1.)), ro = uCam;
    float t = .5, id = 0.; vec2 h;
    for (int i = 0; i < 190; i++) { h = map(ro + rd * t); if (h.x < .0006 * t) { id = h.y; break; } t += h.x * .88; if (t > 60.) break; }
    float seaT = rd.y < 0. ? (-1.25 - ro.y) / rd.y : 1e5;
    vec3 col, n = vec3(0, 0, 1);
    if (id < .5 || seaT < t) {
      if (seaT < 90.) {
        t = seaT; id = 6.; vec3 p = ro + rd * t; n = vec3(0, 1, 0);
        float fade = smoothstep(12., 80., t);
        vec2 w = p.xz * vec2(.55, 1.5);
        float a = vnoise(vec3(w + vec2(uTime * .25, 0.), uTime * .5)), b = vnoise(vec3(w * 2.3 - vec2(uTime * .4, 0.), uTime * .6 + 4.));
        float v = .6 * a + .4 * b;
        col = paint(vec3(.17, .42, .53), vec3(.33, .62, .69), vec3(.6, .8, .8), clamp(v * 1.2 - .1 + .3 * fade, 0., 1.));
        col = mix(col, vec3(.97, .97, .92), .8 * smoothstep(.69, .73, v) * (1. - fade));
        col = mix(col, vec3(.72, .84, .84), fade * .75);
        // Reflections, broken up by the waves
        vec2 bo = (p.xz - uBoat.xz) + vec2(.35 * (a - .5), 0.);
        col = mix(col, vec3(.75, .4, .3), .4 * (1. - smoothstep(1., 1.7, abs(bo.x))) * smoothstep(-.2, .1, bo.y) * (1. - smoothstep(1., 3.6, bo.y)) * step(.42, b));
      } else { t = 100.; id = 0.; col = sky(rd); }
    } else {
      vec3 p = ro + rd * t; n = normal(p, .0012 * max(t * .2, 1.));
      float sh = t < 20. ? shadow(p, n) : 1., oc = t < 20. ? ao(p, n) : 1.;
      float dif = dot(n, L) * .5 + .5;
      float lit = min(smoothstep(.2, .98, dif), mix(.3, 1., sh)) * mix(.55, 1., oc);
      vec3 l = p; float keep = 0.;
      if (id < 2.) {
        vec3 b = transpose(uBodyRot) * (p - uBody);
        if (id < 1.1) l = b;
        else if (id < 1.35) { int i = id < 1.25 ? 0 : 1; l = transpose(uHand[i]) * (p - uEl[i]) + 5.; }
        else { int i = id < 1.45 ? 0 : 1; l = transpose(uFoot[i]) * (p - uAnk[i]) + 9.; }
        float str = .6 * dabs(l * vec3(9., 13., 9.)) + .4 * dabs(l * vec3(17., 23., 17.) + 4.);
        float cloud = fbm(l * 2.2);
        float v = lit * .82 + .1 + (str - .5) * .25 + (cloud - .47) * .4;
        col = paint(vec3(.80, .29, .035), vec3(.965, .5, .075), vec3(1., .69, .25), clamp(v, 0., 1.));
        col = mix(col, vec3(1., .84, .5), .35 * smoothstep(.86, 1., v));
        if (id < 1.1) face(b, col, keep);
      } else if (id < 5.) {
        l = hatSpace(transpose(uBodyRot) * (p - uBody));
        float str = .6 * dabs(l * 11.) + .4 * dabs(l * 23.), v = clamp(lit + (str - .5) * .3 + (fbm(l * 3.) - .47) * .5, 0., 1.);
        if (id < 2.5) {
          col = paint(vec3(.075, .13, .27), vec3(.16, .29, .52), vec3(.36, .52, .74), v);
          vec3 c = l; c.y -= .13 * c.z + .03 * c.x * c.x; // the seam stitches
          float st = abs(c.y - 1.12) - .006;
          col = mix(col, vec3(.42, .56, .74), .6 * (1. - smoothstep(0., .008, st)) * step(.35, fract(atan(c.x, c.z) * 14.)) * step(.8, length(c.xz)));
        } else if (id < 3.8) {
          col = paint(vec3(.68, .42, .08), vec3(.95, .7, .17), vec3(1., .88, .47), v);
          if (id > 3.2) {
            vec3 g = l - vec3(0, 1.12, .945); g.yz = mat2(.99, .139, -.139, .99) * g.yz; vec2 a = g.xy / .13;
            float d = min(abs(length(a - vec2(0, .72)) - .14) - .055, sdSeg(a, vec2(0, .56), vec2(0, -.72)) - .07);
            d = min(d, sdSeg(a, vec2(-.3, .33), vec2(.3, .33)) - .065);
            float ar = abs(length(a - vec2(0, -.12)) - .6) - .07; d = min(d, max(ar, a.y + .22));
            vec2 fl = vec2(abs(a.x) - .6, a.y + .16); d = min(d, max(abs(fl.x) * .85 + fl.y - .13, -fl.y - .1));
            col = mix(col, vec3(.09, .13, .24), 1. - smoothstep(-.02, .05, d));
          }
        } else {
          col = paint(vec3(.05, .06, .1), vec3(.12, .14, .21), vec3(.42, .47, .56), v * .75);
          vec3 r = reflect(rd, n); col = mix(col, vec3(.62, .69, .76), .6 * smoothstep(.8, .92, dot(r, L) + .12 * (str - .5)));
        }
      } else {
        float str = dabs(l * vec3(5., 9., 3.)), cl = fbm(l * 1.4), v = clamp(lit + (str - .5) * .22 + (cl - .47) * .55, 0., 1.);
        if (id < 6.) {
          float bid = floor(p.x / .62), tone = hash(vec3(bid, 5., 5.));
          float grain = vnoise(vec3(p.x * 16., bid, p.z * 1.1)) * .6 + vnoise(vec3(p.x * 42., bid, p.z * 2.)) * .4;
          v = clamp(lit * .8 + .1 + (grain - .5) * .35 + (cl - .47) * .5, 0., 1.);
          col = paint(vec3(.47, .37, .36), vec3(.77, .62, .47), vec3(.93, .82, .65), v);
          col = mix(col, col * vec3(.94, .9, .92), tone);
        } else if (id < 8.) {
          float g = vnoise(vec3(p.x * 4., p.y * 18., p.z * 4.));
          v = clamp(v + (g - .5) * .3, 0., 1.);
          col = paint(vec3(.38, .23, .16), vec3(.68, .45, .27), vec3(.88, .68, .44), v);
          if (id > 7.7) { float hoop = min(abs(abs(p.y - .6) - .3), abs(abs(p.y - .6) - .52)); col = mix(col, vec3(.27, .29, .34), 1. - smoothstep(.035, .045, hoop)); }
        } else if (id < 9.) col = paint(vec3(.13, .16, .21), vec3(.27, .33, .4), vec3(.52, .59, .64), v);
        else if (id < 9.5) {
          col = paint(vec3(.68, .7, .76), vec3(.92, .89, .83), vec3(1., .98, .92), v);
          float ly = p.y + .1; if (length(p.xz - vec2(11.6, -34.)) < 1.2 && fract(ly / 2.) > .5) col = paint(vec3(.55, .16, .12), vec3(.83, .3, .2), vec3(.95, .5, .36), v);
        } else if (id < 9.9) col = vec3(1., .85, .45);
        else if (id < 11.) {
          col = paint(vec3(.55, .15, .11), vec3(.84, .29, .19), vec3(.96, .5, .36), v);
          if (id > 10.4) { vec3 lr = p - vec3(-2.62, .42, -.55); if (abs(fract(atan(lr.x, lr.y) / 6.2832 * 4. + .125) - .5) > .22) col = paint(vec3(.7, .68, .7), vec3(.94, .9, .83), vec3(1., .98, .92), v); }
          else if (id > 10.1 && p.y - uBoat.y > .22 + .1 * pow(p.x - uBoat.x, 2.)) col = vec3(.97, .93, .84);
        } else if (id < 12.) {
          v = clamp(v + (vnoise(p * 2.) - .5) * .5, 0., 1.);
          vec3 rock = paint(vec3(.35, .37, .42), vec3(.57, .57, .56), vec3(.78, .75, .68), v), grass = paint(vec3(.28, .4, .29), vec3(.48, .6, .37), vec3(.7, .77, .5), v);
          col = mix(rock, grass, smoothstep(.45, .7, n.y + .2 * (cl - .5)) * smoothstep(-1., -.6, p.y));
        } else if (id < 13.) col = paint(vec3(.78, .76, .78), vec3(.97, .93, .84), vec3(1., .99, .94), v);
        else { float tw = sin(atan(p.x, p.z) * 90. + p.y * 60.); col = paint(vec3(.5, .37, .24), vec3(.79, .64, .42), vec3(.93, .83, .62), clamp(v + tw * .12, 0., 1.)); }
      }
      // Cast shadows are a cool wash over the paint.
      if (id > 4.9) col = mix(col, col * vec3(.72, .7, .84), (1. - sh) * step(.25, dot(n, L)) * .75);
      else if (keep < .5) col = mix(col, col * vec3(.86, .72, .7), (1. - oc) * .8);
      col = mix(col, vec3(.8, .87, .87), .45 * smoothstep(12., 45., t));
    }
    oColor = vec4(col, id); oGeo = vec4(n, t);
  }`;

export const WATERCOLOR = /* glsl */ `
  precision highp float;
  in vec2 vUv; out vec4 outColor;
  uniform sampler2D tColor, tGeo; uniform vec2 uRes; uniform float uBoil;
  ${NOISE}
  float edgeAt(vec2 uv, float r) {
    vec2 px = r / uRes; vec4 c = texture(tGeo, uv); float ic = texture(tColor, uv).a, e = 0.;
    for (int i = 0; i < 8; i++) {
      float a = float(i) * .7854; vec2 o = vec2(cos(a), sin(a)) * px;
      vec4 g = texture(tGeo, uv + o); float ig = texture(tColor, uv + o).a;
      float dz = (g.w - c.w) / c.w;               // only the near side carries the line
      float far = smoothstep(14., 40., c.w);
      e += (abs(ig - ic) > .05 && dz > -.002 && c.w < 60.) ? mix(1., .4, far) : 0.;
      e += (c.w < 60. ? smoothstep(.012, .04, dz - .02 * (1. - abs(dot(c.xyz, vec3(0,0,1))))) : 0.) * mix(1., .4, far);
      e += c.w < 14. ? .6 * smoothstep(.45, 1.1, 1. - dot(g.xyz, c.xyz)) : 0.;
    }
    return clamp(e / 4., 0., 1.);
  }
  void main() {
    vec2 px = vUv * uRes;
    vec2 wob = vec2(fbm(vec3(px / 26., uBoil)), fbm(vec3(px / 26., uBoil + 9.))) - .47;
    vec2 uv = vUv + (wob * 5. + (vec2(vnoise(vec3(px / 5., 1.)), vnoise(vec3(px / 5., 7.))) - .5) * 1.6) / uRes;
    // Kuwahara: each spot takes the calmest neighbour, which leaves brush-like patches.
    vec3 best = vec3(0.); float bv = 1e9;
    for (int q = 0; q < 4; q++) {
      vec2 s = vec2(q % 2 == 0 ? -1. : 1., q < 2 ? -1. : 1.); vec3 m = vec3(0.), m2 = vec3(0.);
      for (int i = 0; i < 4; i++) for (int j = 0; j < 4; j++) { vec3 c = texture(tColor, uv + s * vec2(i, j) * 1.1 / uRes).rgb; m += c; m2 += c * c; }
      m /= 16.; vec3 v = abs(m2 / 16. - m * m); float va = v.r + v.g + v.b; if (va < bv) { bv = va; best = m; }
    }
    vec3 col = best;
    float rough = vnoise(vec3(px / 9., 3.));
    float line = edgeAt(uv, 1.7), pool = edgeAt(uv, 6.);
    vec3 inkc = col * col * vec3(.62, .5, .5);
    col = mix(col, col * vec3(.86, .8, .8), pool * .55);
    col = mix(col, inkc, line * (.5 + .5 * rough));
    // Paper: grain shows most where the wash is light; the picture ends in a ragged brush edge.
    float g = vnoise(vec3(px / 1.7, 2.)) * .5 + vnoise(vec3(px / 3.6, 5.)) * .5, wash = fbm(vec3(px / 210., 8.));
    col *= 1. + (g - .5) * .1; col = mix(col, col * (1. + (wash - .47) * .35), .8);
    vec3 paper = vec3(.98, .955, .895) * (1. + (g - .5) * .035);
    vec2 b = min(px, uRes - px); float bd = min(b.x, b.y) + 22. * (fbm(vec3(px / 110., 4.)) - .47) * 2. + 6. * (rough - .5);
    float in_ = smoothstep(16., 24., bd);
    col = mix(col, col * vec3(.9, .88, .88), (1. - smoothstep(24., 40., bd)) * .4);
    outColor = vec4(mix(paper, col, in_), 1.);
  }`;
