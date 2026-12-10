// Utilidades IEEE 754 binary32 (Float32) en JavaScript usando Math.fround y DataView.

export const F32_EPSILON = 2 ** -23; // ~1.1920929e-7
export const F64_EPSILON = 2 ** -52; // ~2.2204460e-16

export function f32(x) {
  return Math.fround(x);
}

export function f32Add(a, b) {
  return Math.fround(Math.fround(a) + Math.fround(b));
}

export function f32Sub(a, b) {
  return Math.fround(Math.fround(a) - Math.fround(b));
}

export function f32Mul(a, b) {
  return Math.fround(Math.fround(a) * Math.fround(b));
}

export function f32Div(a, b) {
  return Math.fround(Math.fround(a) / Math.fround(b));
}

export function unpackFloat32(value) {
  const buf = new ArrayBuffer(4);
  const view = new DataView(buf);
  view.setFloat32(0, value, false);
  const bits = view.getUint32(0, false);
  const sign = (bits >>> 31) & 1;
  const exponent = (bits >>> 23) & 0xff;
  const mantissa = bits & 0x7fffff;
  return {
    f32Value: view.getFloat32(0, false),
    sign,
    exponent,
    mantissa,
    hex: `0x${bits.toString(16).toUpperCase().padStart(8, "0")}`,
  };
}
