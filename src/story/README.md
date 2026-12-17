# Story Short kit

Shared pieces for the "Ask why" story Shorts (1080×1920, 30fps).
Each episode lives in `src/shorts/<episode>/` and only writes its own
stage (characters moving through the story), captions and timing.

| File | What it gives you |
| --- | --- |
| `StoryShort.tsx` | The frame: background, captions, top bar, Ask / Pin / Build progress, tagline, music, SFX. Pass `marks` (hook, pin, build, end frames) and the scenes as children. |
| `EpisodeOpener.tsx` | ~2s channel opener: dot + `ASK WHY #0X` + question + logo. `OPENER_FRAMES` is its length. |
| `Captions.tsx` | `StoryCaptions` and `Highlighted`: words in 「」 turn orange. |
| `TerminalCallouts.tsx` | Build it: typed command, output line by line, callout cards that light up their line. `layout` tweaks spacing. |
| `EndCard.tsx` | Logo, one-line answer, chips, comment CTA. |
| `cast.tsx` | Hero (orange dot), Bystander (slate dot), Shop, At (place by center). |
| `anim.ts` | `kf`, `pop`, `fade`, `prog`, `lerp`, `along`, `timeline`. |

Examples: `src/shorts/https-lock` (#01) and `src/shorts/dns` (#02).
