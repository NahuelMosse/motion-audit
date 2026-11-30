import type { Page } from 'playwright';
export type { Page };
export type Level = 'error' | 'warning' | 'info';
/** A validated config file. */
export interface Config {
    /** accepted duration range `[min, max]` (ms) per gesture */
    bands: Record<string, number[]>;
    tokens: {
        durations: number[];
    };
    /** level per finding kind */
    severity: Record<string, string>;
    ignore: {
        id?: string;
        kind?: string;
        element?: string;
        reason: string;
    }[];
}
export interface Finding {
    /** stable `kind:hash` fingerprint */
    id: string;
    level: Level;
    /** one of `kindNames()` */
    kind: string;
    /** the check an `inconclusive` row could not decide */
    check?: string;
    /** label of the control or section */
    element: string;
    detail: string;
    /** sampling intervals (ms) of an `inconclusive` row */
    cadence?: {
        median: number;
        max: number;
    };
}
export interface Coverage {
    /** controls found, including those beyond `max` */
    candidates: number;
    audited: number;
    errored: number;
    max: number;
    /** controls that appeared after the audit counted them */
    late?: number;
    /** checks the frames were too sparse to decide */
    inconclusive?: number;
    /** skipped controls by reason */
    skipped: Record<string, {
        count: number;
        examples: string[];
    }>;
    toggles: {
        candidates: number;
        probed: number;
        skipped: Record<string, number>;
    };
}
export interface AuditOptions {
    /** audit only controls matching these selectors */
    only?: string[];
    /** audit at most this many controls */
    max?: number;
    /** CPU throttling rate (4 is a mid-range phone) */
    cpu?: number;
    /** selector of a control to click for real and record */
    click?: string;
    /** with `click`: click again half-way */
    interrupt?: boolean;
    /** also press and toggle controls for real */
    interact?: boolean;
    /** selectors to write a contact sheet for */
    frames?: string[];
    /** report sections that appear without an entrance */
    entrances?: boolean;
    /** path of a config file, or a config object */
    config?: string | object;
    /** a report.json path, or finding ids to ignore */
    baseline?: string | Iterable<string>;
    /** Playwright storage state (a logged-in session); ignored when a page is passed */
    storageState?: string;
    /** selector to wait for before auditing */
    waitFor?: string;
    /** audit the page the URL redirects to */
    allowRedirect?: boolean;
    /** directory for the report and contact sheets (default: a temp directory) */
    out?: string;
    /** with a page: the URL to reload, when the page's own is not it */
    url?: string;
}
export interface Report {
    /** 1 */
    schemaVersion: number;
    url: string;
    finalUrl: string;
    cpu: number;
    /** 'observe-only' or 'interact' */
    mode: string;
    /** whether the browser reports Long Animation Frames */
    loafSupported: boolean;
    /** development-build signals found on the page */
    devServer: string[];
    /** stylesheets that could not be read */
    cssUnreadable: number;
    coverage: Coverage;
    notes: string[];
    /** per control: label, kind, transition and the measured moments */
    elements: any[];
    sections: {
        section: string;
        animated: boolean;
    }[];
    toggles: any[];
    /** result of `options.click`, or null */
    click: any;
    /** paths of the contact sheets */
    sheets: string[];
    findings: Finding[];
    /** findings already in the baseline */
    baselined: Finding[];
    /** findings dropped by a config ignore */
    suppressed: (Finding & {
        reason: string;
    })[];
    /** directory the report was written to */
    out: string;
}
/**
 * Measured data (recordings, moments, per-element results) is built and consumed by several modules and comes from
 * the page: it is an open record, not a closed shape.
 */
export type Dict = Record<string, any>;
