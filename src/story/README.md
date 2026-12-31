# Story Short kit

Shared pieces for the "Ask why" story Shorts (1080×1920, 30fps).
Each episode lives in `src/shorts/<episode>/` and only writes its own
stage (characters moving through the story), captions and timing.

A short goes opener → Ask why → Pin it down → summary → end card. It has no
Build it part: trying things out step by step belongs to the long films. Still
measure to check the facts. At most one measured number goes into the story,
marked as a simulation, and the data stays in `docs/evidence/<ID>/`. The replay
scenes of earlier episodes are kept as `src/shorts/<episode>/Replay.tsx` and
play as `<ID>-Replay` in the `Replays` folder of the studio, ready for a long film.

| File | What it gives you |
| --- | --- |
| `StoryShort.tsx` | The frame: background, captions, top bar, Ask / Pin progress, tagline, music, SFX. Pass `marks` (hook, pin, end frames) and the scenes as children. |
| `EpisodeOpener.tsx` | ~2s channel opener: dot + `ASK WHY #0X` + question + logo. `OPENER_FRAMES` is its length. |
| `Captions.tsx` | `StoryCaptions` and `Highlighted`: words in 「」 turn orange. |
| `TerminalCallouts.tsx` | For long films: typed command, output line by line, callout cards that light up their line. `layout` tweaks spacing. |
| `EndCard.tsx` | Logo, one-line answer, chips, comment CTA. |
| `cards.tsx` | `Tag` (a short label) and `SummaryList` (the numbered cards before the end card). |
| `cast.tsx` | Hero (orange dot), Bystander (slate dot), Shop, At (place by center). |
| `hero3d/` | The 3D hero for new episodes (three.js). See below. |
| `anim.ts` | `kf`, `pop`, `fade`, `prog`, `lerp`, `along`, `timeline`. |

## 3D hero

`hero3d/Hero3D.tsx` is the hero for new episodes. Its body is the dot of the
"?" or "!" it carries, and that mark can move to its side or turn into other
things. The 2D `Hero` in `cast.tsx` is only for older branches.

```tsx
<Hero3D
  x={240} y={800}
  beats={[[0, "calm"], [90, "wonder"], [200, "sure"]]}
  tricks={[[120, 180, "loading"]]}
/>
```

- Moods: calm, plain, wonder, worried, alarmed, sure (a "b" at its side), happy.
- Tricks: search, signal, love, spark, loading. Add a shape to `TRICK` in
  `MarkHero.tsx` for a new one; it has to be one stroke.
- `energy` sets how big the body acts. Keep it around 0.5 while captions
  explain something; save 1 for the opener and scene changes.
- `hero3d/kit.tsx` has ready-made pieces. Each plays from its own frame 0, so
  put it in a `<Sequence>`.

| Piece | Use it for |
| --- | --- |
| `HeroOpener` (`hero3d/opener.tsx`) | Opener: drops in, a big "?" springs up, the question lands, then the "?" becomes a magnifier. `HERO_OPENER_FRAMES` long; play `OPENER_SOUND` with it. |
| `OpenerNumber` (`hero3d/`) | The result in the opener: one number under a two-line title jumps to its real value. Say where it comes from in `note`. |
| `LensGlass` (`hero3d/transitions.tsx`) | The cut after the opener: its glass grows and opens onto the first scene. Uses the timing and sound of `TRANSITIONS.lens`. |
| `episode.tsx` (`hero3d/`) | What each episode repeats: `HeroCuts` (both scene changes), `holdFor` + `KeyPoint` (pause the story for a key point card) and `heroSounds`. |
| `HeroIris` (`hero3d/opener.tsx`) | The other way out of the opener (`exit="iris"`): he jumps at the camera. |
| `<StoryShort hero3d />` | Top bar where he walks Ask → Pin. Replaces the clock and the bottom bar. |
| `<EpisodeOpener hero3d />` | The earlier opener: rolls in and asks the question. |
| `TRANSITIONS` (`hero3d/transitions.tsx`) | Scene changes: `blind`, `lens`, `blocks`. Use very few: the lens after the opener and the blocks into the end card are enough for an episode; let the rest fade or stay on the same stage. Start each one `cut` frames before the scenes switch, for `frames`, with its `sound`. |
| `HeroWipe` | The earlier scene change; new episodes use `TRANSITIONS`. Start it `WIPE_CUT` frames before the cut, for `WIPE_FRAMES`. |
| `HeroCarry` | Hops from A to B with anything on its head (a letter, a key…). |
| `HeroWaiting` | Waiting or stuck: a loading ring while it melts. |
| `HeroPeek` | A short reminder: leans in from the side with a speech bubble. |
| `HeroPoint` | Key point: lands on a card, then acts. `act` picks how: `thumb`, `cheer`, `sit`, `look` or `warn`. Match it to the line. |
| `<EndCard hero3d />` | End card: stands on the comment card with a heart. |

- He stands on short round legs. `legs={null}` gives the plain ball (use it
  while he rolls), `legs={{ grow }}` slides them in and out, `legs={{ sit: 1 }}`
  sits him down, and `walk()` in `acting.ts` returns a walking pose for
  `HeroPose` or `MarkHeroModel`.
- His short arms hang at his sides and follow the mood: they hold the "b" and
  the magnifier, and go up when he is happy or alarmed. They tuck in together
  with the legs. Pass `arms` to pose them yourself (see `demo/Arms.tsx` for
  waving and holding a letter).
- `HeroPose` places the hero in one exact pose when no piece fits.
- Colors are flat bands, no gradients (brand rule).
- Reference clips: `npx remotion studio src/story/hero3d/demo/index.tsx`.
  `Hero3DElements` plays the shared pieces in the order an episode uses them.

Examples: `src/shorts/https-lock` (#01), `dns` (#02), `port` (#03), `tcp` (#04), `ack` (#05), `window` (#06), `congestion` (#07), `order` (#08), `udp` (#09), `fec` (#10), `migrate` (#11), `queue` (#12), `cache` (#13), `freeze` (#14), `page` (#15), `turn` (#16), `wifi` (#17) and `share` (#18).
The hero has no name: captions call him 電腦 or 你.

## Music

`node scripts/make-story-bgm.mjs <episode>` writes the channel's one track, set to
that episode's timeline (put its frames in `EPISODES`). Every episode uses the
same piece: don't change its key, tempo or chords. Never restart or seek it at a
scene change: it sounds like the track starts over.
