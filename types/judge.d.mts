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
    tokens?: {
        durations?: number[];
    };
}
export declare const transitionOf: (tr: Dict, prop: string) => {
    duration: any;
    easing: any;
} | null;
/**
 * Findings for one audited element: [{ kind, element, detail, key, level? }]. `key` identifies the
 * finding inside its element and kind (moment, property) so fingerprints survive changed numbers.
 * @param el one element of a report's `elements`
 * @param policy duration bands per gesture and duration tokens, as `loadConfig` returns them
 */
export declare const judgeElement: (el: Dict, policy?: Policy) => Judged[];
/**
 * Same kind of control, same moment, different declared durations: no single motion grammar.
 * @param elements the `elements` of a report
 * @param policy
 */
export declare const inconsistencies: (elements: Dict[], policy?: Policy) => Judged[];
export {};
