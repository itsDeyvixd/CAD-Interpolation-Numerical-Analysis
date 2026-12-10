"""Módulo 01 — Siluetas y Fenómeno de Runge (`splines`) · Deyvi Ardila.

Experimentos analíticos sobre dos perfiles exactos en [-1, 1] con referencia Decimal(80):
  1. Perfil 1 (Runge clásico):
       f1(x) = 1 / (1 + 25 x^2)
  2. Perfil 2 (Silueta CAD asimétrica con curvatura no nula en frontera):
       f2(x) = 1 / (1 + 25 (x - 0.2)^2) + 0.35 * cos(pi * x)

Compara sobre nodos equiespaciados (n in {4, 6, 8, 10, 12, 16, 20, 24, 32, 48, 64, 96, 128}):
  - Polinomio global (Lagrange baricéntrico Float64 y Newton Float64 / Float32)
  - Spline cúbico Natural (S''(-1) = S''(1) = 0) en Float64 y Float32
  - Spline cúbico Sujeto / Clamped (S'(±1) = f'(±1)) en Float64 y Float32
  - Spline cúbico Not-a-Knot (continuidad de S''' en x_1 y x_{n-1}) en Float64 y Float32

Mide:
  - Norma infinito ||f - p_n||_inf y ubicación x_max del error máximo (M = 4001 puntos)
  - Error RMS (L2 discreto) y error de tangente ||f' - S'||_inf
  - Orden empírico de convergencia alpha_n = ln(E_prev / E_curr) / ln(h_prev / h_curr)
  - Conteo de operaciones aritméticas (FLOPs): O(n) Thomas vs. O(n^2) Newton

Genera JSON estricto (allow_nan=False, overflow -> null) y CSV en:
  - scripts/output/runge_splines.{json,csv}
  - frontend/public/data/runge_splines.{json,csv}
"""

from __future__ import annotations

import bisect
import csv
import json
import math
import shutil
from decimal import Decimal
from pathlib import Path

from common.ieee754 import (
    PI_DEC,
    dec_cos,
    dec_sin,
    f32,
    f32_add,
    f32_div,
    f32_mul,
    f32_sub,
)

ROOT = Path(__file__).resolve().parent.parent
OUT_DIR = ROOT / "scripts" / "output"
PUBLIC_DATA_DIR = ROOT / "frontend" / "public" / "data"

DEGREES = [4, 6, 8, 10, 12, 16, 20, 24, 32, 48, 64, 96, 128, 256]
SAMPLE_CURVE_DEGREES = [6, 10, 14, 20]
EVAL_GRID_POINTS = 4001


# ---------------------------------------------------------------------------
# Funciones analíticas exactas en Decimal(80)
# ---------------------------------------------------------------------------
def runge_exact(x: Decimal) -> Decimal:
    return Decimal(1) / (Decimal(1) + Decimal(25) * x * x)


def runge_d1_exact(x: Decimal) -> Decimal:
    denom = Decimal(1) + Decimal(25) * x * x
    return (Decimal(-50) * x) / (denom * denom)


def runge_d2_exact(x: Decimal) -> Decimal:
    denom = Decimal(1) + Decimal(25) * x * x
    return Decimal(50) * (Decimal(75) * x * x - Decimal(1)) / (denom * denom * denom)


def cad_exact(x: Decimal) -> Decimal:
    u = x - Decimal("0.2")
    return Decimal(1) / (Decimal(1) + Decimal(25) * u * u) + Decimal("0.35") * dec_cos(PI_DEC * x)


def cad_d1_exact(x: Decimal) -> Decimal:
    u = x - Decimal("0.2")
    denom = Decimal(1) + Decimal(25) * u * u
    return (Decimal(-50) * u) / (denom * denom) - Decimal("0.35") * PI_DEC * dec_sin(PI_DEC * x)


def cad_d2_exact(x: Decimal) -> Decimal:
    u = x - Decimal("0.2")
    denom = Decimal(1) + Decimal(25) * u * u
    return (
        Decimal(50) * (Decimal(75) * u * u - Decimal(1)) / (denom * denom * denom)
        - Decimal("0.35") * PI_DEC * PI_DEC * dec_cos(PI_DEC * x)
    )


PROFILES = {
    "runge": {
        "label": "Runge clásica",
        "tex": r"f_1(x) = \frac{1}{1 + 25x^2}",
        "fn": runge_exact,
        "d1": runge_d1_exact,
        "d2": runge_d2_exact,
    },
    "cad_profile": {
        "label": "Silueta CAD asimétrica",
        "tex": r"f_2(x) = \frac{1}{1 + 25(x - 0.2)^2} + 0.35\cos(\pi x)",
        "fn": cad_exact,
        "d1": cad_d1_exact,
        "d2": cad_d2_exact,
    },
}


def equispaced_nodes_dec(n: int) -> list[Decimal]:
    return [Decimal(-1) + (Decimal(2) * Decimal(i)) / Decimal(n) for i in range(n + 1)]


def build_eval_grid(n_points: int = EVAL_GRID_POINTS) -> list[Decimal]:
    return [Decimal(-1) + (Decimal(2) * Decimal(k)) / Decimal(n_points - 1) for k in range(n_points)]


# ---------------------------------------------------------------------------
# Polinomio global: Lagrange baricéntrico (Float64) y Newton DD (Float64/Float32)
# ---------------------------------------------------------------------------
def barycentric_lagrange_f64(xs: list[float], ys: list[float], x: float) -> float:
    n = len(xs)
    # Pesos baricéntricos equiespaciados escalados para evitar overflow en n <= 128
    weights = [((-1.0) ** j) * math.comb(n - 1, j) for j in range(n)]
    max_w = max(abs(w) for w in weights)
    weights = [w / max_w for w in weights]
    num = 0.0
    den = 0.0
    for j in range(n):
        diff = x - xs[j]
        if diff == 0.0:
            return ys[j]
        term = weights[j] / diff
        num += term * ys[j]
        den += term
    if den == 0.0:
        return float("nan")
    return num / den


def newton_dd_f64(xs: list[float], ys: list[float]) -> tuple[list[float], int]:
    n = len(xs)
    coef = list(ys)
    flops = 0
    for j in range(1, n):
        for i in range(n - 1, j - 1, -1):
            coef[i] = (coef[i] - coef[i - 1]) / (xs[i] - xs[i - j])
            flops += 3
    return coef, flops


def newton_eval_f64(xs: list[float], coef: list[float], x: float) -> float:
    n = len(coef)
    acc = coef[n - 1]
    for i in range(n - 2, -1, -1):
        acc = acc * (x - xs[i]) + coef[i]
    return acc


def newton_dd_f32(xs: list[float], ys: list[float]) -> tuple[list[float], int]:
    n = len(xs)
    xs32 = [f32(v) for v in xs]
    coef = [f32(v) for v in ys]
    flops = 0
    for j in range(1, n):
        for i in range(n - 1, j - 1, -1):
            num = f32_sub(coef[i], coef[i - 1])
            den = f32_sub(xs32[i], xs32[i - j])
            coef[i] = f32_div(num, den)
            flops += 3
    return coef, flops


def newton_eval_f32(xs: list[float], coef: list[float], x: float) -> float:
    n = len(coef)
    xf = f32(x)
    acc = f32(coef[n - 1])
    for i in range(n - 2, -1, -1):
        diff = f32_sub(xf, xs[i])
        acc = f32_add(f32_mul(acc, diff), coef[i])
    return acc


# ---------------------------------------------------------------------------
# Splines cúbicos (Natural, Clamped, Not-a-Knot) mediante algoritmo de Thomas
# ---------------------------------------------------------------------------
def solve_tridiagonal_f64(a: list[float], b: list[float], c: list[float], d: list[float]) -> tuple[list[float], int]:
    n = len(b)
    cp = [0.0] * n
    dp = [0.0] * n
    cp[0] = c[0] / b[0]
    dp[0] = d[0] / b[0]
    flops = 2
    for i in range(1, n):
        denom = b[i] - a[i] * cp[i - 1]
        cp[i] = c[i] / denom if i < n - 1 else 0.0
        dp[i] = (d[i] - a[i] * dp[i - 1]) / denom
        flops += 6 if i < n - 1 else 5
    x = [0.0] * n
    x[n - 1] = dp[n - 1]
    for i in range(n - 2, -1, -1):
        x[i] = dp[i] - cp[i] * x[i + 1]
        flops += 2
    return x, flops


def solve_tridiagonal_f32(a: list[float], b: list[float], c: list[float], d: list[float]) -> tuple[list[float], int]:
    n = len(b)
    cp = [0.0] * n
    dp = [0.0] * n
    cp[0] = f32_div(c[0], b[0])
    dp[0] = f32_div(d[0], b[0])
    flops = 2
    for i in range(1, n):
        denom = f32_sub(b[i], f32_mul(a[i], cp[i - 1]))
        cp[i] = f32_div(c[i], denom) if i < n - 1 else 0.0
        dp[i] = f32_div(f32_sub(d[i], f32_mul(a[i], dp[i - 1])), denom)
        flops += 6 if i < n - 1 else 5
    x = [0.0] * n
    x[n - 1] = dp[n - 1]
    for i in range(n - 2, -1, -1):
        x[i] = f32_sub(dp[i], f32_mul(cp[i], x[i + 1]))
        flops += 2
    return x, flops


def build_cubic_spline(
    xs: list[float],
    ys: list[float],
    mode: str,
    precision: str,
    fp_left: float = 0.0,
    fp_right: float = 0.0,
) -> tuple[list[tuple[float, float, float, float]], int]:
    """Construye spline cúbico (natural | clamped | not-a-knot) y retorna (segmentos, flops)."""
    n = len(xs) - 1
    is_f32 = precision == "float32"
    cast = f32 if is_f32 else float
    add = f32_add if is_f32 else (lambda u, v: u + v)
    sub = f32_sub if is_f32 else (lambda u, v: u - v)
    mul = f32_mul if is_f32 else (lambda u, v: u * v)
    div = f32_div if is_f32 else (lambda u, v: u / v)

    xs_p = [cast(v) for v in xs]
    ys_p = [cast(v) for v in ys]
    h = [sub(xs_p[i + 1], xs_p[i]) for i in range(n)]
    setup_flops = n

    if mode == "not_a_knot":
        # Sistema tridiagonal reducido (n-1)x(n-1) para c_1..c_{n-1} evitando pivote cero en uniforme
        sz = n - 1
        a = [cast(0.0)] * sz
        b = [cast(0.0)] * sz
        c = [cast(0.0)] * sz
        rhs = [cast(0.0)] * sz

        for i in range(1, n):
            idx = i - 1
            a[idx] = h[i - 1]
            b[idx] = mul(cast(2.0), add(h[i - 1], h[i]))
            c[idx] = h[i]
            s_right = div(sub(ys_p[i + 1], ys_p[i]), h[i])
            s_left = div(sub(ys_p[i], ys_p[i - 1]), h[i - 1])
            rhs[idx] = mul(cast(3.0), sub(s_right, s_left))
            setup_flops += 9

        # Eliminación de c_0 en fila idx=0: c_0 = ((h0+h1)/h1)*c_1 - (h0/h1)*c_2
        b[0] = add(b[0], div(mul(h[0], add(h[0], h[1])), h[1]))
        c[0] = sub(c[0], div(mul(h[0], h[0]), h[1]))
        a[0] = cast(0.0)

        # Eliminación de c_n en fila idx=sz-1: c_n = ((h_{n-2}+h_{n-1})/h_{n-2})*c_{n-1} - (h_{n-1}/h_{n-2})*c_{n-2}
        a[sz - 1] = sub(a[sz - 1], div(mul(h[n - 1], h[n - 1]), h[n - 2]))
        b[sz - 1] = add(b[sz - 1], div(mul(h[n - 1], add(h[n - 2], h[n - 1])), h[n - 2]))
        c[sz - 1] = cast(0.0)
        setup_flops += 16

        mid_c, solve_flops = (solve_tridiagonal_f32 if is_f32 else solve_tridiagonal_f64)(a, b, c, rhs)
        c0 = sub(
            mul(div(add(h[0], h[1]), h[1]), mid_c[0]),
            mul(div(h[0], h[1]), mid_c[1]),
        )
        cn = sub(
            mul(div(add(h[n - 2], h[n - 1]), h[n - 2]), mid_c[sz - 1]),
            mul(div(h[n - 1], h[n - 2]), mid_c[sz - 2]),
        )
        c_vals = [c0, *mid_c, cn]
        setup_flops += 12
    else:
        m = n + 1
        a = [cast(0.0)] * m
        b = [cast(0.0)] * m
        c = [cast(0.0)] * m
        rhs = [cast(0.0)] * m

        if mode == "natural":
            b[0] = cast(1.0)
            b[n] = cast(1.0)
        elif mode == "clamped":
            b[0] = mul(cast(2.0), h[0])
            c[0] = h[0]
            slope0 = div(sub(ys_p[1], ys_p[0]), h[0])
            rhs[0] = mul(cast(3.0), sub(slope0, cast(fp_left)))

            a[n] = h[n - 1]
            b[n] = mul(cast(2.0), h[n - 1])
            slopen = div(sub(ys_p[n], ys_p[n - 1]), h[n - 1])
            rhs[n] = mul(cast(3.0), sub(cast(fp_right), slopen))
            setup_flops += 12
        else:
            raise ValueError(f"Modo de spline desconocido: {mode}")

        for i in range(1, n):
            a[i] = h[i - 1]
            b[i] = mul(cast(2.0), add(h[i - 1], h[i]))
            c[i] = h[i]
            s_right = div(sub(ys_p[i + 1], ys_p[i]), h[i])
            s_left = div(sub(ys_p[i], ys_p[i - 1]), h[i - 1])
            rhs[i] = mul(cast(3.0), sub(s_right, s_left))
            setup_flops += 9

        c_vals, solve_flops = (solve_tridiagonal_f32 if is_f32 else solve_tridiagonal_f64)(a, b, c, rhs)

    segments: list[tuple[float, float, float, float]] = []
    for i in range(n):
        ai = ys_p[i]
        ci = c_vals[i]
        di = div(sub(c_vals[i + 1], c_vals[i]), mul(cast(3.0), h[i]))
        bi = sub(
            div(sub(ys_p[i + 1], ys_p[i]), h[i]),
            div(mul(h[i], add(c_vals[i + 1], mul(cast(2.0), c_vals[i]))), cast(3.0)),
        )
        segments.append((ai, bi, ci, di))
    coeff_flops = 10 * n
    return segments, setup_flops + solve_flops + coeff_flops


def eval_spline(
    xs: list[float],
    segments: list[tuple[float, float, float, float]],
    x: float,
    precision: str,
) -> tuple[float, float]:
    """Evalúa (S(x), S'(x)) en el segmento correspondiente mediante Horner y búsqueda binaria."""
    n = len(segments)
    idx = bisect.bisect_right(xs, x) - 1
    if idx < 0:
        idx = 0
    elif idx >= n:
        idx = n - 1
    a_i, b_i, c_i, d_i = segments[idx]
    if precision == "float32":
        dx = f32_sub(x, xs[idx])
        val = f32_add(c_i, f32_mul(dx, d_i))
        val = f32_add(b_i, f32_mul(dx, val))
        val = f32_add(a_i, f32_mul(dx, val))

        d1 = f32_add(f32_mul(2.0, c_i), f32_mul(f32_mul(3.0, d_i), dx))
        d1 = f32_add(b_i, f32_mul(dx, d1))
        return val, d1

    dx = x - xs[idx]
    val = a_i + dx * (b_i + dx * (c_i + dx * d_i))
    d1 = b_i + dx * (2.0 * c_i + 3.0 * d_i * dx)
    return val, d1


# ---------------------------------------------------------------------------
# Métricas y sanitización estricta
# ---------------------------------------------------------------------------
def sanitize_metric(val: float | None) -> float | None:
    if val is None or math.isnan(val) or math.isinf(val):
        return None
    return val


def compute_error_stats(
    approx_vals: list[float],
    exact_vals: list[Decimal],
    grid_f64: list[float],
) -> tuple[float | None, float | None, float | None]:
    max_err = -1.0
    x_at_max = 0.0
    sq_sum = 0.0
    for a, ex, xv in zip(approx_vals, exact_vals, grid_f64):
        if math.isnan(a) or math.isinf(a):
            return None, None, None
        err = abs(float(Decimal(str(a)) - ex))
        if err > max_err:
            max_err = err
            x_at_max = xv
        sq_sum += err * err
    rms = math.sqrt(sq_sum / len(exact_vals))
    return max_err, rms, x_at_max


def compute_d1_linf(approx_d1: list[float], exact_d1: list[Decimal]) -> float | None:
    max_err = 0.0
    for a, ex in zip(approx_d1, exact_d1):
        if math.isnan(a) or math.isinf(a):
            return None
        err = abs(float(Decimal(str(a)) - ex))
        if err > max_err:
            max_err = err
    return max_err


def empirical_order(prev_err: float | None, curr_err: float | None, prev_h: float, curr_h: float) -> float | None:
    if prev_err is None or curr_err is None or prev_err <= 0.0 or curr_err <= 0.0:
        return None
    if prev_h <= curr_h:
        return None
    return round(math.log(prev_err / curr_err) / math.log(prev_h / curr_h), 3)


def run_profile_experiment(profile_key: str, grid_dec: list[Decimal], grid_f64: list[float]) -> dict:
    cfg = PROFILES[profile_key]
    fn = cfg["fn"]
    d1_fn = cfg["d1"]
    d2_fn = cfg["d2"]

    exact_grid = [fn(x) for x in grid_dec]
    exact_d1_grid = [d1_fn(x) for x in grid_dec]

    fp_left = float(d1_fn(Decimal(-1)))
    fp_right = float(d1_fn(Decimal(1)))
    fpp_left = float(d2_fn(Decimal(-1)))
    fpp_right = float(d2_fn(Decimal(1)))

    sample_grid_dec = build_eval_grid(201)
    sample_x = [float(x) for x in sample_grid_dec]
    sample_exact = [float(fn(x)) for x in sample_grid_dec]

    rows: list[dict] = []
    sample_curves: dict[str, dict] = {}

    prev_nat_f64 = None
    prev_cla_f64 = None
    prev_nak_f64 = None
    prev_h = None

    for n in DEGREES:
        h = 2.0 / n
        nodes_dec = equispaced_nodes_dec(n)
        nodes_f64 = [float(x) for x in nodes_dec]
        ys_dec = [fn(x) for x in nodes_dec]
        ys_f64 = [float(y) for y in ys_dec]

        # 1. Polinomio global
        bary_vals_f64 = [barycentric_lagrange_f64(nodes_f64, ys_f64, x) for x in grid_f64]
        newt_coef_f64, newt_flops_f64 = newton_dd_f64(nodes_f64, ys_f64)
        newt_vals_f64 = [newton_eval_f64(nodes_f64, newt_coef_f64, x) for x in grid_f64]

        newt_coef_f32, newt_flops_f32 = newton_dd_f32(nodes_f64, ys_f64)
        newt_vals_f32 = [newton_eval_f32(nodes_f64, newt_coef_f32, x) for x in grid_f64]

        # 2. Splines cúbicos (Natural, Clamped, Not-a-Knot) en Float64 y Float32
        nat_seg_f64, nat_flops = build_cubic_spline(nodes_f64, ys_f64, "natural", "float64")
        nat_eval_f64 = [eval_spline(nodes_f64, nat_seg_f64, x, "float64") for x in grid_f64]

        nat_seg_f32, _ = build_cubic_spline(nodes_f64, ys_f64, "natural", "float32")
        nat_eval_f32 = [eval_spline(nodes_f64, nat_seg_f32, x, "float32") for x in grid_f64]

        cla_seg_f64, cla_flops = build_cubic_spline(nodes_f64, ys_f64, "clamped", "float64", fp_left, fp_right)
        cla_eval_f64 = [eval_spline(nodes_f64, cla_seg_f64, x, "float64") for x in grid_f64]

        cla_seg_f32, _ = build_cubic_spline(nodes_f64, ys_f64, "clamped", "float32", fp_left, fp_right)
        cla_eval_f32 = [eval_spline(nodes_f64, cla_seg_f32, x, "float32") for x in grid_f64]

        nak_seg_f64, nak_flops = build_cubic_spline(nodes_f64, ys_f64, "not_a_knot", "float64")
        nak_eval_f64 = [eval_spline(nodes_f64, nak_seg_f64, x, "float64") for x in grid_f64]

        nak_seg_f32, _ = build_cubic_spline(nodes_f64, ys_f64, "not_a_knot", "float32")
        nak_eval_f32 = [eval_spline(nodes_f64, nak_seg_f32, x, "float32") for x in grid_f64]

        lag_linf_f64, lag_rms_f64, lag_xmax = compute_error_stats(bary_vals_f64, exact_grid, grid_f64)
        newt_linf_f64, _, _ = compute_error_stats(newt_vals_f64, exact_grid, grid_f64)
        newt_linf_f32, newt_rms_f32, _ = compute_error_stats(newt_vals_f32, exact_grid, grid_f64)

        nat_linf_f64, nat_rms_f64, nat_xmax = compute_error_stats([v for v, _ in nat_eval_f64], exact_grid, grid_f64)
        nat_linf_f32, nat_rms_f32, _ = compute_error_stats([v for v, _ in nat_eval_f32], exact_grid, grid_f64)
        nat_d1_linf_f64 = compute_d1_linf([d for _, d in nat_eval_f64], exact_d1_grid)

        cla_linf_f64, cla_rms_f64, cla_xmax = compute_error_stats([v for v, _ in cla_eval_f64], exact_grid, grid_f64)
        cla_linf_f32, cla_rms_f32, _ = compute_error_stats([v for v, _ in cla_eval_f32], exact_grid, grid_f64)
        cla_d1_linf_f64 = compute_d1_linf([d for _, d in cla_eval_f64], exact_d1_grid)

        nak_linf_f64, nak_rms_f64, nak_xmax = compute_error_stats([v for v, _ in nak_eval_f64], exact_grid, grid_f64)
        nak_linf_f32, nak_rms_f32, _ = compute_error_stats([v for v, _ in nak_eval_f32], exact_grid, grid_f64)
        nak_d1_linf_f64 = compute_d1_linf([d for _, d in nak_eval_f64], exact_d1_grid)

        row = {
            "n": n,
            "h": round(h, 10),
            "lagrange_f64_linf": sanitize_metric(lag_linf_f64),
            "newton_f64_linf": sanitize_metric(newt_linf_f64),
            "newton_f32_linf": sanitize_metric(newt_linf_f32),
            "natural_spline_f64_linf": sanitize_metric(nat_linf_f64),
            "natural_spline_f32_linf": sanitize_metric(nat_linf_f32),
            "clamped_spline_f64_linf": sanitize_metric(cla_linf_f64),
            "clamped_spline_f32_linf": sanitize_metric(cla_linf_f32),
            "not_a_knot_f64_linf": sanitize_metric(nak_linf_f64),
            "not_a_knot_f32_linf": sanitize_metric(nak_linf_f32),
            "natural_d1_f64_linf": sanitize_metric(nat_d1_linf_f64),
            "clamped_d1_f64_linf": sanitize_metric(cla_d1_linf_f64),
            "not_a_knot_d1_f64_linf": sanitize_metric(nak_d1_linf_f64),
            "lagrange_f64_rms": sanitize_metric(lag_rms_f64),
            "newton_f32_rms": sanitize_metric(newt_rms_f32),
            "natural_spline_f64_rms": sanitize_metric(nat_rms_f64),
            "natural_spline_f32_rms": sanitize_metric(nat_rms_f32),
            "clamped_spline_f64_rms": sanitize_metric(cla_rms_f64),
            "clamped_spline_f32_rms": sanitize_metric(cla_rms_f32),
            "not_a_knot_f64_rms": sanitize_metric(nak_rms_f64),
            "not_a_knot_f32_rms": sanitize_metric(nak_rms_f32),
            "lagrange_xmax": lag_xmax,
            "natural_xmax": nat_xmax,
            "clamped_xmax": cla_xmax,
            "not_a_knot_xmax": nak_xmax,
            "order_natural_f64": empirical_order(prev_nat_f64, nat_linf_f64, prev_h or h, h),
            "order_clamped_f64": empirical_order(prev_cla_f64, cla_linf_f64, prev_h or h, h),
            "order_not_a_knot_f64": empirical_order(prev_nak_f64, nak_linf_f64, prev_h or h, h),
            "flops_newton_setup": newt_flops_f64,
            "flops_thomas_natural": nat_flops,
            "flops_thomas_clamped": cla_flops,
            "flops_thomas_not_a_knot": nak_flops,
            "newton_f32_overflow": newt_linf_f32 is None,
            "newton_f64_overflow": newt_linf_f64 is None,
        }
        rows.append(row)

        prev_nat_f64 = nat_linf_f64
        prev_cla_f64 = cla_linf_f64
        prev_nak_f64 = nak_linf_f64
        prev_h = h

        if n in SAMPLE_CURVE_DEGREES:
            sample_curves[str(n)] = {
                "n": n,
                "nodes_x": nodes_f64,
                "nodes_y": ys_f64,
                "x": sample_x,
                "exact": sample_exact,
                "lagrange_f64": [sanitize_metric(barycentric_lagrange_f64(nodes_f64, ys_f64, xv)) for xv in sample_x],
                "newton_f32": [sanitize_metric(newton_eval_f32(nodes_f64, newt_coef_f32, xv)) for xv in sample_x],
                "natural_f64": [sanitize_metric(eval_spline(nodes_f64, nat_seg_f64, xv, "float64")[0]) for xv in sample_x],
                "clamped_f64": [sanitize_metric(eval_spline(nodes_f64, cla_seg_f64, xv, "float64")[0]) for xv in sample_x],
                "not_a_knot_f64": [sanitize_metric(eval_spline(nodes_f64, nak_seg_f64, xv, "float64")[0]) for xv in sample_x],
            }

    return {
        "key": profile_key,
        "label": cfg["label"],
        "function_tex": cfg["tex"],
        "exact_endpoints": {
            "f_prime_minus_1": fp_left,
            "f_prime_plus_1": fp_right,
            "f_second_minus_1": fpp_left,
            "f_second_plus_1": fpp_right,
        },
        "convergence": rows,
        "sample_curves": sample_curves,
    }


def run_experiment() -> dict:
    grid_dec = build_eval_grid(EVAL_GRID_POINTS)
    grid_f64 = [float(x) for x in grid_dec]

    runge_res = run_profile_experiment("runge", grid_dec, grid_f64)
    cad_res = run_profile_experiment("cad_profile", grid_dec, grid_f64)

    return {
        "metadata": {
            "module": "splines",
            "author": "Deyvi Ardila",
            "title": "Siluetas y Fenómeno de Runge: Polinomio Global vs. Splines Cúbicos",
            "function_tex": runge_res["function_tex"],
            "domain": [-1, 1],
            "eval_grid_points": len(grid_dec),
            "reference_precision": "Decimal(80)",
            "overflow_marker": None,
            "exact_endpoints": runge_res["exact_endpoints"],
        },
        "convergence": runge_res["convergence"],
        "sample_curves": runge_res["sample_curves"],
        "profiles": {
            "runge": runge_res,
            "cad_profile": cad_res,
        },
    }


def save_outputs(payload: dict) -> None:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    PUBLIC_DATA_DIR.mkdir(parents=True, exist_ok=True)

    json_path = OUT_DIR / "runge_splines.json"
    csv_path = OUT_DIR / "runge_splines.csv"

    with json_path.open("w", encoding="utf-8") as fh:
        json.dump(payload, fh, indent=2, allow_nan=False)

    csv_rows: list[dict] = []
    for profile_key, pdata in payload["profiles"].items():
        for r in pdata["convergence"]:
            formatted = {"profile": profile_key}
            for k, v in r.items():
                formatted[k] = "OVERFLOW" if v is None else v
            csv_rows.append(formatted)

    fieldnames = list(csv_rows[0].keys())
    with csv_path.open("w", newline="", encoding="utf-8") as fh:
        writer = csv.DictWriter(fh, fieldnames=fieldnames)
        writer.writeheader()
        writer.writerows(csv_rows)

    shutil.copy2(json_path, PUBLIC_DATA_DIR / "runge_splines.json")
    shutil.copy2(csv_path, PUBLIC_DATA_DIR / "runge_splines.csv")

    print(f"[OK] JSON estricto (allow_nan=False) guardado en {json_path}")
    print(f"[OK] CSV combinado guardado en {csv_path}")

    for key, pdata in payload["profiles"].items():
        ep = pdata["exact_endpoints"]
        print(f"\n=== Perfil: {pdata['label']} ({key}) | f''(-1)={ep['f_second_minus_1']:.4f}, f''(1)={ep['f_second_plus_1']:.4f} ===")
        print(
            f"{'n':>4} | {'Lag F64':>11} | {'Newt F32':>11} | {'Nat F64':>11} | "
            f"{'Clamp F64':>11} | {'Clamp F32':>11} | {'NaK F64':>11} | {'α(Clamp)':>8}"
        )
        print("-" * 98)
        for r in pdata["convergence"]:
            def fmt(v: float | None) -> str:
                return "OVERFLOW" if v is None else f"{v:.3e}"

            alpha = "-" if r["order_clamped_f64"] is None else f"{r['order_clamped_f64']:.2f}"
            print(
                f"{r['n']:>4} | {fmt(r['lagrange_f64_linf']):>11} | {fmt(r['newton_f32_linf']):>11} | "
                f"{fmt(r['natural_spline_f64_linf']):>11} | {fmt(r['clamped_spline_f64_linf']):>11} | "
                f"{fmt(r['clamped_spline_f32_linf']):>11} | {fmt(r['not_a_knot_f64_linf']):>11} | {alpha:>8}"
            )


if __name__ == "__main__":
    result = run_experiment()
    save_outputs(result)
