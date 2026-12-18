export type Word = {text: string; start: number; end: number};

export type ScenePlan<C extends string, N extends string> = readonly {
  name: N;
  lead: number;
  tail: number;
  cues: readonly (readonly [C, number])[];
}[];

export type Caption = {text: string; from: number; to: number};

const norm = (w: string) => w.toLowerCase().replace(/[^a-z0-9]/g, '');

// Lays scenes and cues end to end from the voice word timings and returns frame helpers plus captions.
export const createTimeline = <C extends string, N extends string>({
  words,
  scenes,
  fps = 30,
  overlap = 16,
  spelled = [],
  maxCaptionWords = 11,
}: {
  words: Record<C, Word[]>;
  scenes: ScenePlan<C, N>;
  fps?: number;
  overlap?: number;
  spelled?: readonly (readonly [RegExp, string])[];
  maxCaptionWords?: number;
}) => {
  const cueStart = {} as Record<C, number>;
  const cueEnd = {} as Record<C, number>;
  const sceneAt = {} as Record<N, {from: number; duration: number}>;
  const cueOrder: C[] = [];

  let cursor = 0;
  for (const scene of scenes) {
    const from = cursor;
    cursor += scene.lead;
    for (const [id, gap] of scene.cues) {
      if (!words[id]) throw new Error(`no voice timings for cue "${id}"; run npm run voiceover`);
      cueOrder.push(id);
      cueStart[id] = cursor;
      cursor += Math.ceil(words[id].at(-1)!.end * fps);
      cueEnd[id] = cursor;
      cursor += gap;
    }
    cursor += scene.tail;
    sceneAt[scene.name] = {from, duration: cursor - from};
  }

  const at = (id: C, word: string, nth = 0) => {
    const hit = words[id].filter((w) => norm(w.text) === norm(word))[nth];
    if (!hit) throw new Error(`"${word}" (#${nth}) is not spoken in ${id}`);
    return cueStart[id] + Math.round(hit.start * fps);
  };

  const local = (scene: N) => (id: C, word: string, nth = 0) => at(id, word, nth) - sceneAt[scene].from;
  const localEnd = (scene: N) => (id: C) => cueEnd[id] - sceneAt[scene].from;

  const written = (text: string) => spelled.reduce((t, [from, to]) => t.replace(from, to), text);

  const captions: Caption[] = cueOrder.flatMap((id) => {
    const spoken = words[id];
    const shown = spoken.map((w) => w.text);
    const chunks: Caption[] = [];
    let first = 0;
    shown.forEach((word, i) => {
      const last = i === shown.length - 1;
      const closes = /[.?!:]”?$/.test(word) && i - first >= 2;
      const long = i - first + 1 >= 7 && /,$/.test(word) && shown.length - i > 3;
      const forced = i - first + 1 >= maxCaptionWords + 3;
      if (!last && !closes && !long && !forced) return;
      chunks.push({
        text: written(shown.slice(first, i + 1).join(' ')),
        from: cueStart[id] + Math.round(spoken[first].start * fps) - 2,
        to: cueStart[id] + Math.round((last ? spoken.at(-1)!.end : spoken[i + 1].start) * fps) + (last ? 12 : -2),
      });
      first = i + 1;
    });
    return chunks;
  });

  return {
    fps,
    overlap,
    duration: cursor,
    cueStart,
    cueEnd,
    cueOrder,
    sceneAt,
    sceneNames: scenes.map((s) => s.name),
    at,
    local,
    localEnd,
    captions,
  };
};

export type Timeline<C extends string, N extends string> = ReturnType<typeof createTimeline<C, N>>;
