import type { ElementHandle } from 'playwright';
import type { Dict, Page } from './types.mjs';
type Handle = ElementHandle<any>;
type Cadence = {
    median: number;
    max: number;
} | null;
export declare const denied: (handle: Handle) => Promise<string | null>;
export declare const sparsity: (motion: any[]) => number;
export declare const reachablePoint: (proxy: Handle) => Promise<any>;
export declare const auditElement: (ctx: Dict, original: Handle, label: string, { hoverOnly }?: {
    hoverOnly?: boolean;
}) => Promise<Dict>;
export declare const eligibleToggles: (page: Page) => Promise<{
    eligible: number[];
    skipped: {
        index: number;
        reason: string;
    }[];
}>;
export declare const probeToggle: (ctx: Dict, index: number) => Promise<Dict>;
export declare const jumpSightingsOf: (moved: Dict[]) => any[];
export declare const clickUnsure: (moved: Dict[]) => any;
export declare const frameCadence: (rec: Dict | null | undefined, from?: number) => Cadence;
export declare const recordingCadence: (rec: Dict) => Cadence;
export declare const clickMeasurer: (ctx: Dict, selector: string, interrupt: boolean, makeAttempt?: (ctx: Dict, selector: string, interrupt: boolean) => any) => {
    (retries?: number): Promise<any>;
    presses: () => number;
    restore: () => Promise<any>;
};
export declare const reducedPass: (ctx: Dict, targets: {
    path: string;
    real: boolean;
    label: string;
}[]) => Promise<{
    per: Map<any, any>;
    hidden: string[];
    infinite: string[];
}>;
export declare const contactSheet: (ctx: Dict, selector: string, out: string) => Promise<string | null>;
export {};
