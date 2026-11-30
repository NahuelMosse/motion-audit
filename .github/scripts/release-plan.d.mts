// Types of release-plan.mjs, which stays plain JavaScript (the release job runs it before anything is installed).
export interface TagTargetInput {
  publishedHere: boolean;
  sha?: string;
  gitHead?: string;
  commitExists?: boolean;
  packedShasum?: string | null;
  publishedShasum?: string | null;
}

export function tagTarget(input: TagTargetInput): { sha?: string; warning?: string };

export class PlanError extends Error {}

export const PACK_ARGS: string[];

export interface PlanInput {
  env: Record<string, string | undefined>;
  name: string;
  version: string;
  pluginVersion: string;
  view: (spec: string, field: string) => string | null;
  pack: (sha: string) => string | null;
  tagExists: (tag: string) => boolean;
  commitInRepo: (sha: string) => boolean;
}

export function planRelease(input: PlanInput): { output: Record<string, string>; log: string[] };

export function packShasumAt(
  sha: string,
  deps?: {
    git?: (args: string[]) => string | null;
    run?: (command: string, args: string[], options: object) => string | Buffer;
  },
): string | null;
