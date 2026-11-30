import type { Report } from './types.mjs';
/**
 * Reads a report.json and checks its schema version.
 * @param file
 */
export declare const readReport: (file: string) => Report;
/**
 * One line per control present in both reports and gesture; controls are paired by label.
 * @param ref
 * @param mine
 */
export declare const compareReports: (ref: Report, mine: Report) => {
    lines: string[];
    differ: number;
    total: number;
    added: import("./types.mjs").Finding[];
    gone: import("./types.mjs").Finding[];
};
export declare const baselineIds: (report: Report) => Set<string>;
