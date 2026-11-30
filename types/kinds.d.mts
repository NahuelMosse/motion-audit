export declare const LEVELS: string[];
/** @type {Record<string, { level: 'error' | 'warning' | 'info', source: 'frames' | 'pixels' | 'css' | 'events', user: string }>} */
export declare const KINDS: {
    'no-feedback': {
        level: string;
        source: string;
        user: string;
    };
    'no-press-feedback': {
        level: string;
        source: string;
        user: string;
    };
    'no-focus-feedback': {
        level: string;
        source: string;
        user: string;
    };
    'hover-only-control': {
        level: string;
        source: string;
        user: string;
    };
    snaps: {
        level: string;
        source: string;
        user: string;
    };
    'layout-animated': {
        level: string;
        source: string;
        user: string;
    };
    'long-frame': {
        level: string;
        source: string;
        user: string;
    };
    'ease-in': {
        level: string;
        source: string;
        user: string;
    };
    duration: {
        level: string;
        source: string;
        user: string;
    };
    linear: {
        level: string;
        source: string;
        user: string;
    };
    'transition-all': {
        level: string;
        source: string;
        user: string;
    };
    'inconsistent-duration': {
        level: string;
        source: string;
        user: string;
    };
    jump: {
        level: string;
        source: string;
        user: string;
    };
    'interrupt-jump': {
        level: string;
        source: string;
        user: string;
    };
    'not-interruptible': {
        level: string;
        source: string;
        user: string;
    };
    'ungated-hover': {
        level: string;
        source: string;
        user: string;
    };
    'reduced-motion-moves': {
        level: string;
        source: string;
        user: string;
    };
    'reduced-motion-residue': {
        level: string;
        source: string;
        user: string;
    };
    'reduced-motion-loop': {
        level: string;
        source: string;
        user: string;
    };
    'reduced-motion-hidden': {
        level: string;
        source: string;
        user: string;
    };
    'reduced-motion-missing': {
        level: string;
        source: string;
        user: string;
    };
    'no-entrance': {
        level: string;
        source: string;
        user: string;
    };
    inconclusive: {
        level: string;
        source: string;
        user: string;
    };
    'click-target': {
        level: string;
        source: string;
        user: string;
    };
};
/** @returns {string[]} every finding kind a report can carry */
export declare const kindNames: () => string[];
