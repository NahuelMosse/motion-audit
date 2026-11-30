export interface TransformSnapshot {
    transform?: string;
    translate?: string;
    scale?: string;
    rotate?: string;
}
/**
 * { tx, ty, sx, sy, rot } from the computed `transform`, `translate`, `scale` and `rotate` values.
 * @param snap
 */
export declare const transformState: (snap: TransformSnapshot) => {
    tx: number;
    ty: number;
    sx: number;
    sy: number;
    rot: number;
};
/**
 * What a press still does under reduced motion beyond a small scale change.
 * @param rest computed styles at rest
 * @param pressed computed styles while pressed
 * @returns empty when nothing moves more than that
 */
export declare const reducedMoves: (rest: TransformSnapshot, pressed: TransformSnapshot) => string;
/**
 * Any transform left after release.
 * @param rest computed styles at rest
 * @param released computed styles after the release
 * @returns empty when nothing is left
 */
export declare const reducedResidue: (rest: TransformSnapshot, released: TransformSnapshot) => string;
