export declare const proxyOf: (n: Element) => Element;
export declare const reachability: (n: any) => {
    state: string;
    reason: string;
} | {
    reason?: undefined;
    state: string;
};
export declare const hitPoint: (n: Element, points: number[][]) => {
    x: number;
    y: number;
} | null;
export declare const describeElement: (n: Element) => string;
export declare const elementInfo: (n: Element) => {
    kind: string;
    selected: boolean;
};
export declare const readTransition: (n: Element) => {
    properties: string[];
    durations: string;
    easings: string[];
};
export declare const cssPath: (n: Element) => string;
export declare const waitSettled: (n: Element, { minMs, quietMs, capMs }: {
    minMs: number;
    quietMs: number;
    capMs: number;
}) => Promise<any>;
export declare const denyReason: (n: any, { selector, text, flags, named }: {
    selector: string;
    text: string;
    flags: string;
    named: string;
}) => string | null;
export declare const ungatedHoverMotion: () => {
    found: string[];
    unreadable: number;
};
export declare const hasReducedMotionRule: () => {
    found: boolean;
    unreadable: number;
};
export declare const scrollPass: ({ step, stepMs, tail, maxScrollers }: {
    step: number;
    stepMs: number;
    tail: number;
    maxScrollers: number;
}) => Promise<{
    sections: {
        section: string;
        animated: boolean;
    }[];
    loaf: any;
    keyframeLayout: string[];
    scrollers: number;
}>;
export declare const invisibleContent: () => string[];
export declare const infiniteAnimations: ({ spinnerPx }: {
    spinnerPx: number;
}) => string[];
export declare const devSignals: () => string[];
