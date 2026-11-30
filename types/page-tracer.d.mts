interface TracerConfig {
    cols: string[];
    skip: string[];
    subtreeCap: number;
    pageCap: number;
    mountCap: number;
    minSize: number;
}
export declare const tracer: (cfg: TracerConfig) => void;
export {};
