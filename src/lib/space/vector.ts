export type Vec3 = [number, number, number];

export const add = (a: Vec3, b: Vec3, scale = 1): Vec3 => [
    a[0] + b[0] * scale,
    a[1] + b[1] * scale,
    a[2] + b[2] * scale,
];
export const subtract = (a: Vec3, b: Vec3) => add(a, b, -1);
export const dot = (a: Vec3, b: Vec3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cross = (a: Vec3, b: Vec3): Vec3 => [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0],
];
export const length = (a: Vec3) => Math.hypot(...a);
export const normalize = (a: Vec3): Vec3 => {
    const size = length(a) || 1;
    return [a[0] / size, a[1] / size, a[2] / size];
};
