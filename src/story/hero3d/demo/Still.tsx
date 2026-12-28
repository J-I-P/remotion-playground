// One pose on a transparent background, for the brand asset kit:
// npx remotion still src/story/hero3d/demo/index.tsx Hero3DStill calm.png --props='{"mood":"calm"}'
import { acting } from "../acting";
import { MarkHeroModel, type Trick } from "../MarkHero";
import { Hero3DStage, type Mood } from "../model";

// The moment of each act that reads best when it stands still.
const AT: Record<Mood, number> = {
  calm: 0, plain: 0, wonder: 1000, worried: 1000, alarmed: 1000, sure: 1000, happy: 5,
};

export type StillProps = { mood: Mood; trick: Trick | null };

export const Hero3DStill: React.FC<StillProps> = ({ mood, trick }) => {
  const act = acting(mood, AT[mood]);
  const aside = trick === "search" || (mood === "sure" && !trick);
  return (
    <Hero3DStage width={1024} height={1024} size={370}>
      <group position={[aside ? -0.45 : 0, -0.95, 0]}>
        <MarkHeroModel
          {...act}
          mood={mood}
          yaw={0.22 + (mood === "wonder" ? 0 : act.yaw)}
          lean={mood === "wonder" ? 0.1 : act.lean}
          trick={trick ?? undefined}
          morph={trick ? 1 : 0}
          spin={2.4}
        />
      </group>
    </Hero3DStage>
  );
};
