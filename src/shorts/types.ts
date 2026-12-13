// The data one step-by-step Short is made from. A new episode is a new
// object of this shape (see episodes/), not new layout code.

export type Prerequisite = {
  title: string;
  detail: string;
  // How the item is ticked off: a check mark, or a switch turned on.
  done: "check" | "toggle";
};

export type Pill = {
  text: string;
  // "accent": orange status pill. "light": white chip, e.g. an app name.
  tone: "accent" | "light";
};

export type Step = {
  title: string;
  detail: string;
  // What the phone shows. Rendered inside the phone frame; it can animate
  // with useCurrentFrame(), which counts from the start of this step.
  Screen: React.FC;
  pill?: Pill;
  // Frame (inside the step) the pill pops in. Default 30.
  pillAt?: number;
};

export type ShortEpisode = {
  prerequisites: {
    title: string;
    subtitle: string;
    items: Prerequisite[];
    footer: string;
  };
  steps: Step[];
  end: {
    title: string;
    subtitle: string;
    // Short summary of the flow; the last item is highlighted in orange.
    flow: string[];
    cta: {
      label: string;
      title: string;
      keyword: string;
      detail: string;
      chips: string[];
    };
    disclaimer: string[];
  };
};
