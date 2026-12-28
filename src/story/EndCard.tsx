// End card: logo, the episode's one-line answer, its key ideas as chips,
// and the comment call to action.
import { Logo } from "../brand/Logo";
import { COLORS, FONTS } from "../brand/tokens";
import { HeroThanks } from "./hero3d/kit";
import { FlowChips, MonoLabel, Reveal, Scene } from "../shorts/parts";

export const EndCard: React.FC<{
  duration: number;
  title: string;
  subtitle: string;
  chips: string[];
  titleSize?: number;
  hero3d?: boolean; // the 3D hero sits on the comment card
}> = ({ duration, title, subtitle, chips, titleSize = 92, hero3d = false }) => (
  <Scene duration={duration} fadeOut={false}>
    <Reveal delay={0} style={{ position: "absolute", top: hero3d ? 130 : 230, left: 0, right: 0 }}>
      <Logo variant="stacked" height={260} style={{ margin: "0 auto" }} />
    </Reveal>
    <div style={{ position: "absolute", top: hero3d ? 570 : 680, left: 0, right: 0, textAlign: "center" }}>
      <Reveal delay={8}>
        <div style={{ fontFamily: FONTS.body, fontWeight: 700, fontSize: titleSize, color: COLORS.fg }}>{title}</div>
      </Reveal>
      <Reveal delay={14}>
        <div style={{ marginTop: 14, fontFamily: FONTS.body, fontSize: 36, color: COLORS.muted }}>{subtitle}</div>
      </Reveal>
    </div>
    <div style={{ position: "absolute", top: hero3d ? 830 : 960, left: 0, right: 0 }}>
      <FlowChips items={chips} delay={20} />
    </div>
    <Reveal
      delay={40}
      style={{
        position: "absolute",
        top: hero3d ? 1290 : 1180,
        left: 90,
        right: 90,
        padding: "44px 48px",
        borderRadius: 28,
        backgroundColor: COLORS.surface,
        border: `2px solid ${COLORS.border}`,
      }}
    >
      <MonoLabel size={24}>Ask why. Pin it down. Build it.</MonoLabel>
      <div style={{ marginTop: 20, fontFamily: FONTS.body, fontWeight: 700, fontSize: 52, lineHeight: 1.35, color: COLORS.fg }}>
        你最近好奇的「為什麼」是什麼？
      </div>
      <div style={{ marginTop: 14, fontFamily: FONTS.body, fontSize: 32, color: COLORS.muted }}>
        {hero3d ? "留言告訴我，一起把它弄懂" : "留言告訴我，下一集一起把它弄懂"}
      </div>
    </Reveal>
    {hero3d && <HeroThanks x={850} ground={1290} />}
  </Scene>
);
