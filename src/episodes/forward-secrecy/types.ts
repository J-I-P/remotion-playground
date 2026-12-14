// One shot of the storyboard (分鏡). Shot ids match the storyboard doc, so
// a note like "2-8 is too slow" maps straight to one entry here.
export type Shot = {
  id: string;
  // Length in seconds. Change it and every later shot moves.
  sec: number;
  // Narration line (旁白). Shown as subtitles until the voice-over exists.
  say?: string | [number, string][]; // text, or [startSec, text] lines
  // The picture. Its useCurrentFrame() counts from the start of the shot.
  V: React.FC;
};
