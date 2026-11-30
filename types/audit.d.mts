import type { AuditOptions, Page, Report } from './types.mjs';
/**
 * Audits the motion of a page: hover, press and focus feedback, transitions, scroll, long frames and reduced motion.
 * @param pageOrUrl a URL, or a Playwright page that has already been navigated
 * @param o
 */
export declare const audit: (pageOrUrl: string | Page, o?: AuditOptions) => Promise<Report>;
/**
 * 0 clean, 1 findings that fail, 2 the audit did not cover enough to mean anything.
 * @param report
 * @param options `strict`: warnings fail too; `minCoverage`: 0 to 1, audited / candidates
 */
export declare const exitCode: (report: Report, { strict, minCoverage }?: {
    strict?: boolean;
    minCoverage?: number;
}) => 0 | 1 | 2;
