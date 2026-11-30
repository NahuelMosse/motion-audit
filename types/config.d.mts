import type { Config, Dict, Finding } from './types.mjs';
export type { Config };
export declare const CONFIG_FILE = "motion-audit.config.json";
export declare class ConfigError extends Error {
}
/**
 * Fingerprint of a finding: stable across runs because it uses the element's label and the
 * moment/property that identifies the finding, never DOM indices or measured numbers.
 * An `inconclusive` row carries the `check` it could not decide and the hash of that check's own finding.
 * @param f
 * @returns `kind:hash`
 */
export declare const fingerprint: (f: {
    kind: string;
    check?: string;
    element: string;
    key?: string;
}) => string;
/**
 * Everything that loosens the audit (bands, tokens, a lowered severity, an ignore) needs a reason.
 * @param raw the parsed config
 * @param [source] named in the error messages
 * @throws {ConfigError}
 */
export declare const validateConfig: (raw: any, source?: string) => Config;
/**
 * Reads and validates a config file; without `path`, `motion-audit.config.json` in `cwd` when it exists.
 * @param [path]
 * @param [cwd]
 * @throws {ConfigError}
 */
export declare const loadConfig: (path?: string, cwd?: string) => Config;
export declare const finalize: (raw: (Dict & {
    kind: string;
    element: string;
})[], config: Config, { devServer }?: {
    devServer?: boolean | undefined;
}) => {
    findings: Finding[];
    suppressed: (Finding & {
        reason: string;
    })[];
};
