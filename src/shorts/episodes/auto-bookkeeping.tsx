// Episode: 自動記帳捷徑 — the channel's first Short, rebuilt on the template.
// Phone screens are simplified mockups drawn in code, not screenshots.
import { Easing, interpolate, useCurrentFrame } from "remotion";
import { BRAND, COLORS, FONTS } from "../../brand/tokens";
import { clamp, SCREEN, Tap, useReveal } from "../parts";
import type { ShortEpisode } from "../types";

const AMOUNT = 152;
const NAVY = BRAND.navy;

// Step 1 — a light payment receipt. On light surfaces, text is navy and any
// orange text uses Orange Ink (brand contrast rule).
const PaymentDone: React.FC = () => {
  const frame = useCurrentFrame();
  const amount = Math.round(
    interpolate(frame, [12, 40], [0, AMOUNT], {
      ...clamp,
      easing: Easing.out(Easing.cubic),
    }),
  );
  const check = useReveal(10, 0);
  const row = (label: string, value: string) => (
    <div
      key={label}
      style={{
        display: "flex",
        justifyContent: "space-between",
        padding: "20px 0",
        borderBottom: `2px solid ${BRAND.line}`,
        fontSize: 24,
      }}
    >
      <span style={{ color: BRAND.slate, fontFamily: FONTS.body }}>
        {label}
      </span>
      <span style={{ color: NAVY, fontFamily: FONTS.mono, fontWeight: 700 }}>
        {value}
      </span>
    </div>
  );
  return (
    <div
      style={{ position: "absolute", inset: 0, backgroundColor: BRAND.paper }}
    >
      <div style={{ height: 470, backgroundColor: BRAND.orange }} />
      <div
        style={{
          position: "absolute",
          top: 140,
          left: 0,
          right: 0,
          textAlign: "center",
          fontFamily: FONTS.body,
          fontWeight: 700,
          fontSize: 32,
          color: NAVY,
        }}
      >
        付款結果
      </div>
      <div
        style={{
          ...check,
          position: "absolute",
          top: 210,
          left: SCREEN.width / 2 - 70,
          width: 140,
          height: 140,
          borderRadius: "50%",
          backgroundColor: BRAND.white,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <svg width={76} height={76} viewBox="0 0 24 24">
          <path
            d="M5 12.5 L10 17 L19 7.5"
            fill="none"
            stroke={NAVY}
            strokeWidth={3.2}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
      <div
        style={{
          position: "absolute",
          top: 400,
          left: 36,
          right: 36,
          padding: "36px 0",
          borderRadius: 28,
          backgroundColor: BRAND.white,
          textAlign: "center",
          boxShadow: "0 12px 30px rgba(14, 28, 44, 0.12)",
        }}
      >
        <div
          style={{ fontFamily: FONTS.body, fontSize: 26, color: BRAND.slate }}
        >
          付款成功
        </div>
        <div
          style={{
            marginTop: 8,
            fontFamily: FONTS.display,
            fontWeight: 700,
            fontSize: 84,
            color: NAVY,
          }}
        >
          NT$ {amount}
        </div>
      </div>
      <div
        style={{
          position: "absolute",
          top: 640,
          left: 36,
          right: 36,
          padding: "8px 32px",
          borderRadius: 28,
          backgroundColor: BRAND.white,
        }}
      >
        {row("付款時間", "2026-12-08 18:53")}
        {row("店名", "全家便利商店")}
        {row("原始金額", `NT$ ${AMOUNT}`)}
      </div>
      <div
        style={{
          ...useReveal(46),
          position: "absolute",
          top: 960,
          left: 36,
          right: 36,
          padding: "40px 40px",
          borderRadius: 28,
          backgroundColor: NAVY,
        }}
      >
        <div
          style={{
            fontFamily: FONTS.display,
            fontWeight: 700,
            fontSize: 44,
            color: COLORS.accent,
          }}
        >
          付款完成
        </div>
        <div
          style={{
            marginTop: 10,
            fontFamily: FONTS.body,
            fontSize: 26,
            color: COLORS.fg,
          }}
        >
          捷徑即將啟動 &gt;&gt;
        </div>
      </div>
    </div>
  );
};

// Step 2 — lock screen, the bank's notification drops in.
const LockScreen: React.FC = () => {
  const frame = useCurrentFrame();
  const drop = interpolate(frame, [18, 30], [0, 1], {
    ...clamp,
    easing: Easing.out(Easing.back(1.4)),
  });
  return (
    <div style={{ position: "absolute", inset: 0, backgroundColor: "#0A1622" }}>
      <div
        style={{
          position: "absolute",
          top: 150,
          width: "100%",
          textAlign: "center",
        }}
      >
        <div
          style={{
            fontFamily: FONTS.body,
            fontWeight: 500,
            fontSize: 30,
            color: COLORS.fg,
          }}
        >
          12月8日 週二
        </div>
        <div
          style={{
            fontFamily: FONTS.display,
            fontWeight: 700,
            fontSize: 168,
            color: COLORS.fg,
            lineHeight: 1.1,
          }}
        >
          18:53
        </div>
      </div>
      <div
        style={{
          position: "absolute",
          top: 420,
          left: 28,
          right: 28,
          padding: "28px 32px",
          borderRadius: 34,
          backgroundColor: "rgba(255, 255, 255, 0.95)",
          opacity: Math.min(1, drop * 1.4),
          transform: `translateY(${(1 - drop) * -160}px)`,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <div
            style={{
              width: 64,
              height: 64,
              borderRadius: 16,
              backgroundColor: BRAND.success,
              color: BRAND.white,
              fontFamily: FONTS.body,
              fontWeight: 700,
              fontSize: 20,
              lineHeight: 1.1,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              textAlign: "center",
            }}
          >
            國泰
            <br />
            世華
          </div>
          <div
            style={{
              flex: 1,
              fontFamily: FONTS.body,
              fontWeight: 700,
              fontSize: 30,
              color: NAVY,
            }}
          >
            國泰世華
          </div>
          <div
            style={{ fontFamily: FONTS.body, fontSize: 22, color: BRAND.slate }}
          >
            現在
          </div>
        </div>
        <div
          style={{
            marginTop: 18,
            fontFamily: FONTS.body,
            fontWeight: 700,
            fontSize: 30,
            color: NAVY,
          }}
        >
          刷卡消費通知
        </div>
        <div
          style={{
            marginTop: 6,
            fontFamily: FONTS.mono,
            fontSize: 26,
            color: BRAND.slate,
          }}
        >
          NT$ {AMOUNT}
        </div>
      </div>
    </div>
  );
};

const CATEGORIES = [
  "飲食",
  "日常用品",
  "交通",
  "水電瓦斯",
  "電話網路",
  "居家",
  "治裝",
  "娛樂",
  "學習深造",
  "敗家",
];
const TAP_AT = 40;

// Step 3 — the Shortcut asks for a category; 飲食 gets tapped.
const PickCategory: React.FC = () => {
  const frame = useCurrentFrame();
  const picked = frame >= TAP_AT + 4;
  const menu = useReveal(4, 30);
  const itemH = 82;
  return (
    <div style={{ position: "absolute", inset: 0, backgroundColor: "#0A1622" }}>
      <div
        style={{
          ...menu,
          position: "absolute",
          top: 150,
          left: 28,
          right: 28,
          padding: "24px 20px",
          borderRadius: 30,
          backgroundColor: COLORS.surface,
          border: `2px solid ${COLORS.border}`,
        }}
      >
        <div
          style={{
            padding: "0 16px 14px",
            fontFamily: FONTS.body,
            fontSize: 24,
            color: COLORS.muted,
          }}
        >
          選擇分類
        </div>
        {CATEGORIES.map((name, i) => {
          const active = i === 0 && picked;
          return (
            <div
              key={name}
              style={{
                height: itemH,
                padding: "0 20px",
                borderRadius: 16,
                display: "flex",
                alignItems: "center",
                fontFamily: FONTS.body,
                fontWeight: active ? 700 : 400,
                fontSize: 30,
                color: active ? COLORS.onAccent : COLORS.fg,
                backgroundColor: active ? COLORS.accent : "transparent",
              }}
            >
              {name}
            </div>
          );
        })}
      </div>
      <Tap x={SCREEN.width / 2} y={150 + 24 + 52 + itemH / 2} at={TAP_AT} />
    </div>
  );
};

// Step 4 — the Shortcut writes the entry and confirms.
const Confirm: React.FC = () => (
  <div style={{ position: "absolute", inset: 0, backgroundColor: "#0A1622" }}>
    <div
      style={{
        ...useReveal(4, 30),
        position: "absolute",
        top: 250,
        left: 28,
        right: 28,
        padding: "40px 36px",
        borderRadius: 30,
        backgroundColor: COLORS.surface,
        border: `2px solid ${COLORS.border}`,
        textAlign: "center",
      }}
    >
      <div
        style={{
          fontFamily: FONTS.body,
          fontSize: 28,
          lineHeight: 1.6,
          color: COLORS.fg,
        }}
      >
        已在「預設帳本」的「國泰 Credit」
        <br />
        記錄支出 {AMOUNT}：全盈支付金融科技
        <br />
        股份有限公司 (飲食)
      </div>
      <div
        style={{
          marginTop: 30,
          height: 84,
          borderRadius: 18,
          backgroundColor: COLORS.accent,
          color: COLORS.onAccent,
          fontFamily: FONTS.display,
          fontWeight: 700,
          fontSize: 32,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        Done
      </div>
    </div>
    <div
      style={{
        ...useReveal(14, 20),
        position: "absolute",
        top: 660,
        left: 28,
        right: 28,
        height: 84,
        padding: "0 30px",
        borderRadius: 18,
        backgroundColor: BRAND.white,
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        fontSize: 26,
      }}
    >
      <span style={{ fontFamily: FONTS.body, color: BRAND.slate }}>金額</span>
      <span style={{ fontFamily: FONTS.mono, fontWeight: 700, color: NAVY }}>
        {AMOUNT}
      </span>
    </div>
  </div>
);

const FIELDS: [string, string][] = [
  ["金額", String(AMOUNT)],
  ["類別", "飲食"],
  ["帳戶", "國泰 Credit"],
  ["入帳日", "2026年12月8日"],
  ["成員", "自己"],
];

const Field: React.FC<{
  label: string;
  value: string;
  at: number;
  last: boolean;
}> = ({ label, value, at, last }) => (
  <div
    style={{
      ...useReveal(at, 12),
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      height: 84,
      padding: "0 28px",
      borderBottom: last ? "none" : `2px solid ${COLORS.border}`,
      fontSize: 26,
    }}
  >
    <span style={{ fontFamily: FONTS.body, color: COLORS.muted }}>{label}</span>
    <span style={{ fontFamily: FONTS.body, fontWeight: 700, color: COLORS.fg }}>
      {value}
    </span>
  </div>
);

// Step 5 — the bookkeeping app shows the new entry.
const Recorded: React.FC = () => {
  const toast = useReveal(64, 20, 10);
  return (
    <div style={{ position: "absolute", inset: 0, backgroundColor: "#0A1622" }}>
      <div
        style={{
          position: "absolute",
          top: 110,
          left: 28,
          right: 28,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          fontFamily: FONTS.body,
          fontSize: 26,
          color: COLORS.fg,
        }}
      >
        <span style={{ fontSize: 34 }}>✕</span>
        <div
          style={{
            display: "flex",
            borderRadius: 30,
            backgroundColor: COLORS.surface,
            padding: 6,
          }}
        >
          <span
            style={{
              padding: "8px 28px",
              borderRadius: 24,
              backgroundColor: COLORS.bg2,
              fontWeight: 700,
            }}
          >
            支出
          </span>
          <span style={{ padding: "8px 28px", color: COLORS.muted }}>收入</span>
        </div>
        <span
          style={{
            padding: "8px 24px",
            borderRadius: 24,
            backgroundColor: COLORS.accent,
            color: COLORS.onAccent,
            fontWeight: 700,
          }}
        >
          儲存
        </span>
      </div>
      <div
        style={{
          position: "absolute",
          top: 200,
          left: 28,
          right: 28,
          padding: "22px 0",
          borderRadius: 20,
          backgroundColor: COLORS.surface,
          textAlign: "center",
          fontFamily: FONTS.body,
          fontWeight: 700,
          fontSize: 30,
          color: COLORS.fg,
        }}
      >
        2026年12月8日 週二
      </div>
      <div
        style={{
          position: "absolute",
          top: 300,
          left: 28,
          right: 28,
          borderRadius: 20,
          backgroundColor: COLORS.surface,
        }}
      >
        {FIELDS.map(([label, value], i) => (
          <Field
            key={label}
            label={label}
            value={value}
            at={8 + i * 6}
            last={i === FIELDS.length - 1}
          />
        ))}
      </div>
      <div
        style={{
          position: "absolute",
          top: 760,
          left: 28,
          right: 28,
          padding: "24px 28px",
          borderRadius: 20,
          backgroundColor: COLORS.surface,
          fontFamily: FONTS.body,
          fontSize: 24,
          lineHeight: 1.9,
          color: COLORS.muted,
        }}
      >
        <div>標籤</div>
        <div>收據照片最多 3 張</div>
        <div style={{ color: COLORS.fg, fontWeight: 700 }}>
          全盈支付金融科技股份有限公司
        </div>
      </div>
      <div
        style={{
          position: "absolute",
          top: 1130,
          left: 28,
          right: 28,
          display: "flex",
          gap: 20,
          fontFamily: FONTS.body,
          fontWeight: 700,
          fontSize: 28,
        }}
      >
        <div
          style={{
            flex: 1,
            height: 84,
            borderRadius: 18,
            border: `2px solid ${COLORS.accent}`,
            color: COLORS.accent,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          儲存
        </div>
        <div
          style={{
            flex: 1,
            height: 84,
            borderRadius: 18,
            backgroundColor: COLORS.accent,
            color: COLORS.onAccent,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          再記一筆
        </div>
      </div>
      <div
        style={{
          ...toast,
          position: "absolute",
          top: 520,
          left: SCREEN.width / 2 - 170,
          width: 340,
          height: 96,
          borderRadius: 20,
          backgroundColor: COLORS.accent,
          color: COLORS.onAccent,
          fontFamily: FONTS.body,
          fontWeight: 700,
          fontSize: 32,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          boxShadow: "0 20px 50px rgba(0, 0, 0, 0.4)",
        }}
      >
        已新增一筆支出
      </div>
    </div>
  );
};

const RUNNING = { text: "捷徑執行中", tone: "accent" } as const;

export const autoBookkeeping: ShortEpisode = {
  prerequisites: {
    title: "使用前提",
    subtitle: "開始之前，請先確認以下三件事",
    items: [
      {
        title: "安裝「國泰世華」App",
        detail: "捷徑從它的通知擷取消費資訊",
        done: "check",
      },
      {
        title: "安裝「Pennyworth」App",
        detail: "記帳 App，捷徑自動寫入這裡",
        done: "check",
      },
      {
        title: "國泰世華 App 開啟通知",
        detail: "通知出現，捷徑才能在背景擷取資訊",
        done: "toggle",
      },
    ],
    footer: "缺一不可 / ALL REQUIRED",
  },
  steps: [
    {
      title: "付款完成",
      detail: `在便利商店用手機付款，金額 NT$ ${AMOUNT}`,
      Screen: PaymentDone,
    },
    {
      title: "捷徑自動啟動",
      detail: "收到國泰世華通知，捷徑在背景自動擷取金額執行",
      Screen: LockScreen,
      pill: RUNNING,
      pillAt: 36,
    },
    {
      title: "點選消費分類",
      detail: "跳出分類選單，輕點「飲食」",
      Screen: PickCategory,
      pill: RUNNING,
      pillAt: 8,
    },
    {
      title: "自動帶入記帳資料",
      detail: "從通知擷取金額與商家，寫入 Pennyworth",
      Screen: Confirm,
      pill: RUNNING,
      pillAt: 8,
    },
    {
      title: "記帳完成",
      detail: "Pennyworth 自動新增一筆支出",
      Screen: Recorded,
      pill: { text: "Pennyworth", tone: "light" },
      pillAt: 10,
    },
  ],
  end: {
    title: "自動記帳捷徑",
    subtitle: "付款後，輕點一下就記好帳",
    flow: ["付款", "選分類", "自動記帳"],
    cta: {
      label: "Get the shortcut",
      title: "留言或私訊",
      keyword: "自動記帳",
      detail: "我把捷徑連結分享給你",
      chips: ["留言", "私訊"],
    },
    disclaimer: [
      "捷徑為個人自製，與國泰世華、Pennyworth 官方無關。",
      "捷徑會讀取通知內容，請自行確認後再安裝。",
    ],
  },
};
