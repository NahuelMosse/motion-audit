import type { Dict } from './types.mjs';
export declare const undecidedOf: (el: Dict, later: (Dict | null)[]) => Dict[];
export declare const clickRows: (label: string, first: Dict, unconfirmed: string[], reruns: Dict[]) => (Dict & {
    kind: string;
    element: string;
})[];
export declare const clickRerun: (measure: (retries?: number) => Promise<Dict>, reruns: Dict[]) => () => Promise<Dict | null>;
export declare const confirmToggle: (r: Dict, again: Dict[]) => Dict;
export declare const toggleRow: (r: Dict) => {
    kind: string;
    check: string;
    element: any;
    key: string;
    detail: string;
    cadence: any;
} | null;
