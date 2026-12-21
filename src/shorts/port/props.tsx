// Story props for the port Short (Ask why #03). Same flat style as #01/#02:
// a building is one computer, each window is a port, a clerk sitting at a
// window is a program listening on it.
import { BRAND, COLORS, FONTS } from "../../brand/tokens";
import { KAOMOJI_FONT } from "../../story/cast";

export type BuildingSpec = {
  x: number;
  y: number;
  width: number;
  ports: string[];
};

export const WIN = { w: 170, h: 180 };
const AWNING = 34;
const SIGN = 86;
export const BUILDING_H = AWNING + SIGN + WIN.h + 60;

// Middle of window i (where a clerk sits).
export const windowXY = (b: BuildingSpec, i: number) => {
  const step = b.width / b.ports.length;
  return {
    x: b.x - b.width / 2 + step * (i + 0.5),
    y: b.y - BUILDING_H / 2 + AWNING + SIGN + 16 + WIN.h / 2,
  };
};
// Where a letter waits in front of the building.
export const doorXY = (b: BuildingSpec) => ({ x: b.x, y: b.y - BUILDING_H / 2 - 70 });

// A computer as a building: name + house number (IP) on the sign, and a row
// of numbered windows (ports). Empty windows have their shutter down.
export const Building: React.FC<
  BuildingSpec & {
    name: string;
    plate: string;
    open?: boolean[]; // which windows have someone at them
    glow?: number[]; // 0..1 per window
    plateGlow?: number;
  }
> = ({ x, y, width, ports, name, plate, open = [], glow = [], plateGlow = 0 }) => {
  const stripes = Math.max(4, Math.round(width / 60));
  return (
    <div style={{ position: "absolute", left: x - width / 2, top: y - BUILDING_H / 2, width, height: BUILDING_H }}>
      <div style={{ display: "flex", height: AWNING }}>
        {Array.from({ length: stripes }, (_, i) => (
          <div
            key={i}
            style={{
              flex: 1,
              backgroundColor: i % 2 ? COLORS.surface : "rgba(255,255,255,0.85)",
              borderBottomLeftRadius: 17,
              borderBottomRightRadius: 17,
            }}
          />
        ))}
      </div>
      <div
        style={{
          height: BUILDING_H - AWNING,
          boxSizing: "border-box",
          border: "3px solid rgba(255,255,255,0.6)",
          borderTop: "none",
          borderRadius: "0 0 16px 16px",
          backgroundColor: COLORS.surface,
        }}
      >
        <div
          style={{
            height: SIGN,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 16,
            fontFamily: FONTS.mono,
            fontWeight: 700,
            fontSize: 30,
            color: COLORS.fg,
            whiteSpace: "nowrap",
          }}
        >
          {name}
          <div
            style={{
              padding: "2px 12px",
              borderRadius: 8,
              backgroundColor: COLORS.accent,
              color: COLORS.onAccent,
              fontSize: 22,
              boxShadow: plateGlow ? `0 0 ${30 * plateGlow}px ${COLORS.accent}` : "none",
              transform: `scale(${1 + 0.15 * plateGlow})`,
            }}
          >
            {plate}
          </div>
        </div>
        <div style={{ display: "flex", marginTop: 16 }}>
          {ports.map((p, i) => (
            <div key={p} style={{ flex: 1, display: "flex", justifyContent: "center" }}>
              <Window port={p} open={open[i] ?? false} glow={glow[i] ?? 0} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

const Window: React.FC<{ port: string; open: boolean; glow: number }> = ({ port, open, glow }) => (
  <div
    style={{
      position: "relative",
      width: WIN.w,
      height: WIN.h,
      boxSizing: "border-box",
      borderRadius: 14,
      border: `3px solid ${glow > 0.05 ? COLORS.accent : "rgba(255,255,255,0.35)"}`,
      backgroundColor: open ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.25)",
      boxShadow: glow ? `0 0 ${36 * glow}px ${COLORS.accent}` : "none",
      overflow: "visible",
    }}
  >
    {/* shutter */}
    {!open && (
      <div
        style={{
          position: "absolute",
          inset: 6,
          borderRadius: 8,
          backgroundImage: "repeating-linear-gradient(rgba(255,255,255,0.14) 0 6px, transparent 6px 18px)",
        }}
      />
    )}
    {/* the window's number */}
    <div
      style={{
        position: "absolute",
        left: "50%",
        bottom: -22,
        transform: `translateX(-50%) scale(${1 + 0.2 * glow})`,
        padding: "2px 14px",
        borderRadius: 10,
        backgroundColor: glow > 0.05 ? COLORS.accent : BRAND.paper,
        color: BRAND.navy,
        fontFamily: FONTS.mono,
        fontWeight: 700,
        fontSize: 28,
        whiteSpace: "nowrap",
      }}
    >
      {port}
    </div>
  </div>
);

// A program: a small slate dot with a face, sitting at (or walking to) a window.
export const Clerk: React.FC<{
  x: number;
  y: number;
  face: string;
  tag?: string;
  opacity?: number;
  scale?: number;
  bump?: number; // 0..1 squash when bumping into a taken window
}> = ({ x, y, face, tag, opacity = 1, scale = 1, bump = 0 }) => (
  <div
    style={{
      position: "absolute",
      left: x - 100,
      top: y - 70,
      width: 200,
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      opacity,
      transform: `scale(${scale})`,
      transformOrigin: "50% 75%",
    }}
  >
    <div
      style={{
        fontFamily: KAOMOJI_FONT,
        fontSize: 30,
        height: 44,
        lineHeight: 1,
        display: "flex",
        alignItems: "center",
        color: COLORS.fg,
        whiteSpace: "pre",
      }}
    >
      {face}
    </div>
    <div
      style={{
        marginTop: 6,
        width: 62,
        height: 62,
        borderRadius: "50%",
        backgroundColor: BRAND.slateLight,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        transform: `scale(${1 + bump * 0.25}, ${1 - bump * 0.25})`,
      }}
    >
      {tag && (
        <div
          style={{
            fontFamily: FONTS.mono,
            fontWeight: 700,
            fontSize: 22,
            color: BRAND.navy,
          }}
        >
          {tag}
        </div>
      )}
    </div>
  </div>
);

// The letter: who it's for, and the house number with the window after it.
export const PortLetter: React.FC<{
  to: string;
  ip: string;
  port?: string;
  portReveal?: number; // 0..1
  dim?: boolean;
}> = ({ to, ip, port, portReveal = 1, dim = false }) => (
  <div
    style={{
      width: 300,
      padding: "14px 20px",
      boxSizing: "border-box",
      borderRadius: 10,
      backgroundColor: BRAND.paper,
      boxShadow: "0 10px 30px rgba(0,0,0,0.35)",
      color: BRAND.navy,
      fontFamily: FONTS.mono,
      fontWeight: 700,
      opacity: dim ? 0.7 : 1,
    }}
  >
    <div style={{ fontSize: 20, color: BRAND.slate }}>To:</div>
    <div style={{ fontSize: 26, whiteSpace: "nowrap" }}>{to}</div>
    <div
      style={{
        marginTop: 8,
        paddingTop: 8,
        borderTop: `2px dashed ${BRAND.slate}`,
        fontSize: 23,
        display: "flex",
        alignItems: "baseline",
        whiteSpace: "nowrap",
      }}
    >
      <span style={{ fontFamily: FONTS.body, color: BRAND.slate, marginRight: 8 }}>門牌</span>
      <span>{ip}</span>
      {port && (
        <span
          style={{
            color: BRAND.orangeInk,
            opacity: portReveal,
            display: "inline-block",
            transform: `scale(${0.6 + 0.4 * portReveal})`,
            transformOrigin: "0 70%",
          }}
        >
          :{port}
        </span>
      )}
    </div>
  </div>
);
