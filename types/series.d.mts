import type { Dict } from './types.mjs';
export interface Jump {
    atMs: number;
    size: number;
}
export interface SeriesResult {
    from: number;
    to: number;
    startT: number;
    firstT: number;
    durationMs: number;
    samples: number;
    easeInTie: boolean;
    cadence: {
        median: number;
        max: number;
    };
    overshootPct: number;
    shape: string;
    settled: boolean;
    jumps: Jump[];
    unresolved: number;
}
export type Move = SeriesResult & {
    prop: string;
};
export declare const round: (x: number, d?: number) => number;
export declare const median: (a: number[]) => number;
export declare const COLS: string[];
export declare const PROP_OF: Record<string, string>;
export declare const EPS: Record<string, number>;
export declare const unwrap: (v: number[]) => number[];
/**
 * Duration, curve shape, overshoot and jumps of one property sampled over time; null when it did not move.
 * @param t sample times (ms)
 * @param v sampled values
 * @param eps smallest change that counts as movement
 * @param cuts indices where the series joins two nodes
 * @param longFrames `[startMs, durationMs]` of the recording's long frames
 * @param reads times the values were read at, when they differ from `t`
 */
export declare const analyzeSeries: (t: number[], v: number[], eps: number, cuts?: number[], longFrames?: number[][], reads?: number[]) => SeriesResult | null;
export declare const animatedMove: (m: Dict) => boolean;
export declare const analyzeElement: (el: Dict, longFrames?: number[][]) => {
    label: any;
    root: any;
    moves: Move[];
} | null;
export declare const joinRemounts: (elems: Dict[]) => Dict[];
/**
 * The moves of every element a tracer recording followed.
 * `longFrames`: [[startMs, durationMs]] of the recording's long frames: jumps they explain are not reported.
 * @param rec a recording from the page tracer
 * @param options
 */
export declare const analyzeRecording: (rec: {
    elems?: Dict[];
} | null | undefined, { longFrames }?: {
    longFrames?: number[][];
}) => ({
    label: any;
    root: any;
    moves: Move[];
} | null)[];
/**
 * 'ease-in' when the curve starts slower than it ends; 'linear'; otherwise 'ok'.
 * @param e a CSS easing function
 */
export declare const easingKind: (e: string) => 'linear' | 'ease-in' | 'ok';
