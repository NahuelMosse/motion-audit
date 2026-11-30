// Turns what was measured on one element into findings. Pure: no browser, no config file.
import { BANDS, EASE_IN_MIN_MS, FRAME_MS, INCONSISTENT_MIN_GAP_MS, INCONSISTENT_RATIO, LAYOUT_PROPS, SPARSE_DENSITY } from './constants.mjs';
import { animatedMove, easingKind } from './series.mjs';
import { isDense, measuredFor } from './sightings.mjs';
import { MEASURE_MIN_MS, SIGHTING_MIN_SAMPLES } from './constants.mjs';
import type { Dict, Level } from './types.mjs';
import type { Cadence } from './sightings.mjs';

export interface Judged {
  kind: string;
  element: string;
  detail: string;
  key: string;
  level?: Level;
  check?: string;
  cadence?: Cadence;
}

interface Policy {
  bands?: Record<string, number[]>;
  tokens?: { durations?: number[] };
}

// The declared duration and easing of the transition that animates `prop`, or null if none does.
export const transitionOf = (tr: Dict, prop: string) => {
  const longhand = (p: string) => p === prop || prop.startsWith(`${p}-`) || p === 'all';
  const i = tr.properties.findIndex(longhand);
  if (i < 0) return null;
  return { duration: tr.durations[i % tr.durations.length], easing: tr.easings[i % tr.easings.length] };
};

const isLink = (kind: string) => kind === 'a' || kind === 'link';
const isInput = (kind: string) => kind === 'input';

const closeToToken = (ms: number, tokens?: number[]) => (tokens ?? []).some((x) => Math.abs(x - ms) <= 1);

/**
 * Findings for one audited element: [{ kind, element, detail, key, level? }]. `key` identifies the
 * finding inside its element and kind (moment, property) so fingerprints survive changed numbers.
 * @param el one element of a report's `elements`
 * @param policy duration bands per gesture and duration tokens, as `loadConfig` returns them
 */
export const judgeElement = (el: Dict, policy: Policy = {}): Judged[] => {
  const bands: Record<string, number[]> = { ...BANDS, ...policy.bands };
  const out: Judged[] = [];
  const seen = new Set();
  const add = (kind: string, detail: string, key: string, level?: Level, extra?: Dict) => {
    if (seen.has(`${kind}|${key}`)) return;
    seen.add(`${kind}|${key}`);
    out.push({ kind, element: el.label, detail, key, ...(level ? { level } : {}), ...extra });
  };
  // A check the frames were too sparse to decide: same fingerprint as the finding it could not confirm or rule out.
  const unsure = (check: string, detail: string, key: string, cadence: Cadence) =>
    add('inconclusive', `${detail}: frames too sparse: median Δt ${cadence.median} ms, max ${cadence.max} ms`, `${check} ${key}`, undefined, {
      check,
      key,
      cadence,
    });
  for (const [moment, d] of Object.entries<Dict | null>(el.moments)) {
    if (!d) continue;
    const tr = d.transition ?? el.transition;
    if (moment === 'focus' && d.hiddenUntilHover) {
      add('hover-only-control', 'revealed by hover only: keyboard focus leaves it invisible', 'focus');
      continue;
    }
    const responds = d.changed.length > 0 || d.pixels;
    if (!responds) {
      if (moment === 'focus') add('no-focus-feedback', 'keyboard focus shows nothing', 'focus');
      else if (moment === 'hover' && !el.selected && !isInput(el.kind))
        add('no-feedback', 'hover: nothing visible changes', 'hover', isLink(el.kind) ? 'warning' : undefined);
      else if (moment === 'press' && !isLink(el.kind) && !isInput(el.kind)) add('no-press-feedback', 'press: nothing visible changes', 'press');
      continue;
    }
    const visual = d.changed.filter((p: string) => !/^outline/.test(p));
    const animated = visual.filter((p: string) => transitionOf(tr, p)?.duration > 0);
    const measured = d.motion.some((m: Dict) => m.moves.some(animatedMove));
    if (moment !== 'focus' && visual.length && !animated.length && !measured) add('snaps', `${moment}: ${visual.join(', ')} change with no transition`, moment);
    for (const p of animated) {
      const { duration, easing } = transitionOf(tr, p)!;
      const [lo, hi] = bands[moment] ?? [0, Infinity];
      if ((duration < lo || duration > hi) && !closeToToken(duration, policy.tokens?.durations))
        add('duration', `${moment}: ${p} ${duration} ms, outside ${lo}-${hi} ms`, `${moment} ${p}`);
      const k = easingKind(easing);
      if (k === 'ease-in') add('ease-in', `${moment}: ${p} eases in (${easing}): the response starts late`, `declared ${p}`);
      if (k === 'linear' && /transform|scale|translate|opacity/.test(p)) add('linear', `${moment}: ${p} moves linearly`, p);
    }
    const layout = animated.filter((p: string) => LAYOUT_PROPS.test(p));
    const measuredLayout = d.motion.flatMap((e: Dict) =>
      e.moves.filter((m: Dict) => /^layout/.test(m.prop) && animatedMove(m)).map((m: Dict) => `${e.label} ${m.prop}`),
    );
    if (layout.length || measuredLayout.length)
      add(
        'layout-animated',
        `${moment}: animates layout (${[...layout, ...measuredLayout].join(', ')}): moves neighbours and costs layout every frame`,
        moment,
      );
    if (!animated.length) {
      for (const e of d.motion as Dict[])
        for (const m of e.moves as Dict[]) {
          if (m.shape === 'linear' && /^(translate|scale|opacity)/.test(m.prop) && animatedMove(m))
            add('linear', `${moment}: ${e.label} ${m.prop} moves linearly (measured)`, `measured ${e.label} ${m.prop}`);
        }
    }
    // The stylesheet says this gesture eases in: its own measured motion, sampled too sparsely to be fitted, cannot
    // rule that out, so it stays visible as undecided (never nothing).
    // The measured ease-in of the control is ruled out only by a recording that saw its own motion of a declared property
    // with enough samples, densely enough, to fit a curve: no motion recorded, too few samples or sparse ones decide nothing.
    // A declared duration too short to hold that many frames at 60 Hz is not judged by measurement at all (the declared curve
    // is), and a recording that was dense is never called too sparse.
    const wanted = new Set(
      animated
        .filter((p: string) => easingKind(transitionOf(tr, p)!.easing) === 'ease-in' && transitionOf(tr, p)!.duration >= MEASURE_MIN_MS)
        .flatMap(measuredFor),
    );
    if (wanted.size) {
      const root = d.motion.find((e: Dict) => e.root);
      const label = d.rootLabel ?? root?.label;
      const mine = (root?.moves ?? []).filter((m: Dict) => wanted.has(m.prop));
      const fitted = (m: Dict) => m.samples >= SIGHTING_MIN_SAMPLES && m.samples / (m.durationMs / FRAME_MS) >= SPARSE_DENSITY && !m.easeInTie;
      if (label && mine.length && isDense(d.cadence) && !mine.some((m: Dict) => (m.shape === 'ease-in' && m.durationMs > EASE_IN_MIN_MS) || fitted(m))) {
        // Dense frames and a fit that cannot tell the curve from an ease-in: the declared curve decides, so it is the finding.
        if (mine.some((m: Dict) => m.easeInTie && m.durationMs > EASE_IN_MIN_MS))
          add('ease-in', `${moment}: ${label} measured ease-in (the fit ties with it and the stylesheet declares it)`, `measured ${label}`);
      } else if (label && !isDense(d.cadence) && !mine.some((m: Dict) => (m.shape === 'ease-in' && m.durationMs > EASE_IN_MIN_MS) || fitted(m))) {
        const worst = mine.map((m: Dict) => m.cadence).sort((x: Cadence, y: Cadence) => y.max - x.max)[0];
        if (worst) unsure('ease-in', `${moment}: ${label} is declared to ease in, the measured curve cannot confirm it`, `measured ${label}`, worst);
        else
          add(
            'inconclusive',
            `${moment}: ${label} is declared to ease in and its motion was not recorded with enough samples to fit a curve`,
            `ease-in measured ${label}`,
            undefined,
            { check: 'ease-in', key: `measured ${label}`, cadence: d.cadence },
          );
      }
    }
    for (const e of d.motion as Dict[])
      for (const m of e.moves as Dict[]) {
        if (m.easeInTie && m.durationMs > EASE_IN_MIN_MS && m.samples / (m.durationMs / FRAME_MS) < SPARSE_DENSITY)
          unsure('ease-in', `${moment}: ${e.label} ${m.prop} may ease in`, `measured ${e.label}`, m.cadence);
        if (m.shape === 'ease-in' && m.durationMs > EASE_IN_MIN_MS)
          add('ease-in', `${moment}: ${e.label} ${m.prop} measured ease-in over ${m.durationMs} ms`, `measured ${e.label}`);
        for (const j of m.jumps) add('jump', `${moment}: ${e.label} ${m.prop} jumps ${j.size} at ${j.atMs} ms`, `${moment} ${e.label} ${m.prop}`);
      }
  }
  for (const d of Object.values<Dict | null>(el.moments)) {
    const tr = d?.transition ?? el.transition;
    if (tr.properties.includes('all') && tr.durations.some((x: number) => x > 0)) {
      add('transition-all', '`transition: all` animates whatever changes, layout included', 'all');
      break;
    }
  }
  for (const u of el.undecided ?? []) add('inconclusive', u.detail, `${u.check} ${u.key}`, undefined, { check: u.check, key: u.key, cadence: u.cadence });
  if (el.interruptUnsure && !el.interrupt?.length)
    unsure('interrupt-jump', 'hover left mid-way: the animation restarted but the value cannot be followed', 'hover', el.interruptUnsure);
  if (el.interrupt?.length)
    add('interrupt-jump', `hover left mid-way: ${el.interrupt.map((j: Dict) => `${j.label} ${j.prop}`).join(', ')} jump instead of reversing`, 'hover');
  if (el.reduced?.moves) add('reduced-motion-moves', `with prefers-reduced-motion it still moves (${el.reduced.moves})`, 'press');
  if (el.reduced?.residue) add('reduced-motion-residue', `with prefers-reduced-motion a transform stays after release (${el.reduced.residue})`, 'press');
  return out;
};

/**
 * Same kind of control, same moment, different declared durations: no single motion grammar.
 * @param elements the `elements` of a report
 * @param policy
 */
export const inconsistencies = (elements: Dict[], policy: Policy = {}): Judged[] => {
  const groups = new Map<string, Map<number, string[]>>();
  for (const el of elements)
    for (const [moment, d] of Object.entries<Dict | null>(el.moments)) {
      if (!d || moment === 'focus') continue;
      const tr = d.transition ?? el.transition;
      const durs = d.changed.map((p: string) => transitionOf(tr, p)?.duration).filter((x: number) => x > 0);
      if (!durs.length) continue;
      const key = `${el.kind} ${moment}`;
      if (!groups.has(key)) groups.set(key, new Map());
      const top = Math.max(...durs);
      groups.get(key)!.set(top, [...(groups.get(key)!.get(top) ?? []), el.label]);
    }
  const out: Judged[] = [];
  for (const [key, byDur] of groups) {
    const ds = [...byDur.keys()].sort((a, b) => a - b);
    if (ds.length < 2 || ds.at(-1)! / ds[0] < INCONSISTENT_RATIO || ds.at(-1)! - ds[0] < INCONSISTENT_MIN_GAP_MS) continue;
    if (ds.every((x) => closeToToken(x, policy.tokens?.durations))) continue;
    out.push({
      kind: 'inconsistent-duration',
      element: key,
      key,
      detail: ds.map((x) => `${x} ms (${byDur.get(x)!.slice(0, 2).join(', ')}${byDur.get(x)!.length > 2 ? ', ...' : ''})`).join(' vs '),
    });
  }
  return out;
};
