import type { Dict } from './types.mjs';
export interface Cadence {
    median: number;
    max: number;
}
export interface MotionCoverage {
    moment?: string;
    label: string;
    prop: string;
    samples: number;
    unresolved: boolean | number;
    maxDt: number;
}
export interface SightingCoverage {
    ran: boolean;
    mark: Cadence | null;
    moves: MotionCoverage[];
}
export interface Sighting {
    label: string;
    prop: string;
    moment?: string;
    dense?: boolean;
    cadence?: Cadence;
}
export interface Rerun {
    saw?: Sighting[];
    coverage?: SightingCoverage | null;
}
export declare const coverageOf: (moved: Dict[], { ran, mark, moment }?: {
    ran?: boolean;
    mark?: Cadence | null;
    moment?: string;
}) => SightingCoverage;
export declare const NO_COVERAGE: SightingCoverage;
export declare const mergeCoverage: (a: SightingCoverage, b: SightingCoverage) => SightingCoverage;
export declare const sameMotion: (a: Sighting | MotionCoverage, b: Sighting | MotionCoverage) => boolean;
export declare const canSee: (coverage: SightingCoverage | null | undefined, sighting: Sighting, { mark }?: {
    mark?: boolean;
}) => boolean;
export declare const isDense: (cadence: Cadence | null | undefined) => boolean;
export declare const undecidedSightings: (sightings: Sighting[], reruns: Rerun[], opts?: {
    mark?: boolean;
}) => {
    sighting: Sighting;
    cause: string;
}[];
export declare const unconfirmedVerdict: (sightings: Sighting[], reruns: Rerun[], opts?: {
    mark?: boolean;
}) => string;
export declare const undecidedReason: (cause: string, runs: number) => string;
export declare const measuredFor: (cssProp: string) => string[];
