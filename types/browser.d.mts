import type { BrowserContext, ElementHandle } from 'playwright';
import type { Dict, Page } from './types.mjs';
/** A Long Animation Frame: `[start, duration, scripts]`, in ms on the tracer's clock. */
export type LoafEntry = [number, number, Dict[]?];
export declare class AuditError extends Error {
}
export declare const TRACER_CONFIG: {
    cols: string[];
    skip: string[];
    subtreeCap: number;
    pageCap: number;
    mountCap: number;
    minSize: number;
};
export declare const snapshot: (h: ElementHandle<Element>, props: string[]) => Promise<{
    [k: string]: string;
}>;
export declare const diff: (a: Dict, b: Dict) => string[];
export declare const shot: (page: Page, box: {
    x: number;
    y: number;
    width: number;
    height: number;
}) => Promise<string>;
export declare const toMs: (list: unknown) => number[];
export declare const traced: (page: Page, root: ElementHandle<Element>, action: () => unknown) => Promise<{
    rec: any;
    motion: ({
        label: any;
        root: any;
        moves: import("./series.mjs").Move[];
    } | null)[];
    long: {
        duration: number;
        scripts: Dict[];
    }[];
}>;
export declare const setUnattributedLimit: (page: Page, ms: number) => WeakMap<Page, number>;
export declare const unattributedLimit: (page: Page) => number;
export declare const auxPage: (context: BrowserContext, { session }?: {
    session?: boolean | undefined;
}) => Promise<Page>;
export declare const idleFrameNoise: (page: Page, ms?: number) => Promise<number>;
export declare const calibrateFrames: (context: BrowserContext) => Promise<number>;
export declare const longFramesBetween: (loaf: LoafEntry[], from: number, to?: number, unattributedMs?: number) => {
    duration: number;
    scripts: Dict[];
}[];
export declare const longWindows: (loaf: LoafEntry[], from: number, unattributedMs?: number) => number[][];
export declare const describeLong: (long: {
    duration: number;
    scripts?: Dict[];
}[]) => {
    frames: number[];
    culprit: string;
};
export declare const createPseudoStates: (context: BrowserContext, page: Page) => Promise<{
    force(handle: ElementHandle<Element>, states: string[], ancestors?: Record<string, string[]>): Promise<{
        id: number;
        states: string[];
    }[]>;
    clear(ids: {
        id: number;
    }[]): Promise<void>;
    detach: () => Promise<void>;
    session: import("playwright").CDPSession;
}>;
declare const sameDocument: (a: string, b: string) => boolean;
export declare const sameLocation: typeof sameDocument;
export declare const load: (page: Page, url: string, { waitFor, allowRedirect }?: {
    waitFor?: string;
    allowRedirect?: boolean;
}) => Promise<{
    landed: string;
    redirected: boolean;
    loadedAt: number;
}>;
export declare const createPixelComparer: (context: BrowserContext) => Promise<{
    stats: (a: string, b: string, tolerance?: number) => Promise<{
        changed: number;
        total: number;
        max: number;
    }>;
    differ(a: string, b: string): Promise<boolean>;
    close: () => Promise<void>;
}>;
export {};
