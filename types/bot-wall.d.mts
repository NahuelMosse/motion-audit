/** Whether `url` is an http(s) page outside this machine. */
export declare const isExternal: (url: string) => boolean;
/**
 * The reason an answer is a bot wall or an error page, or null when it looks like the site.
 * @param answer
 */
export declare const wallReason: ({ status, html }: {
    status: number;
    html: string;
}) => string | null;
/**
 * Asks `url` for its page and returns the reason it is a bot wall or an error page, or null (also when it is not an
 * external page, or does not answer: the audit then reports its own error).
 * @param url
 * @param [deps]
 */
export declare const httpWall: (url: string, { fetch: get }?: {
    fetch?: typeof fetch;
}) => Promise<string | null>;
export declare const wallMessage: (url: string, reason: string) => string;
