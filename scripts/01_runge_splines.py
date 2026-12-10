"""Módulo 01 — Siluetas y Fenómeno de Runge (`splines`).

Experimento analítico sobre la función de Runge:
    f(x) = 1 / (1 + 25 x^2),   x in [-1, 1]

Compara con referencia exacta en Decimal(80):
  1. Polinomio interpolante global (nodos equiespaciados) en Float64 y Float32
  2. Spline cúbico natural (S''(-1) = S''(1) = 0) en Float64 y Float32
  3. Spline cúbico sujeto / clamped (S'(-1) = f'(-1), S'(1) = f'(1)) en Float64 y Float32

Genera:
  - scripts/output/runge_splines.json
  - scripts/output/runge_splines.csv
  - frontend/public/data/runge_splines.json
  - frontend/public/data/runge_splines.csv
"""

from __future__ import annotations

import csv
import json
import math
import shutil
from decimal import Decimal
from pathlib import Path

from common.ieee754 import f32, f32_add, f32_div, f32_mul, f32_sub

ROOT = Path(__file__).resolve().parent.parent
OUT_DIR = ROOT / "scripts" / "output"
PUBLIC_DATA_DIR = ROOT / "frontend" / "public" / "data"

DEGREES = [4, 6, 8, 10, 12, 14, 16, 20, 24, 28, 32]
SAMPLE_CURVE_DEGREES = [6, 10, 14, 20]


def runge_exact(x: Decimal) -> Decimal:
    return Decimal(1) / (Decimal(1) + Decimal(25) * x * x)


def runge_d1_exact(x: Decimal) -> Decimal:
    denom = Decimal(1) + Decimal(25) * x * x
    return (Decimal(-50) * x) / (denom * denom)


def runge_d2_exact(x: Decimal) -> Decimal:
    denom = Decimal(1) + Decimal(25) * x * x
    return Decimal(50) * (Decimal(75) * x * x - Decimal(1)) / (denom * denom * denom)


def equispaced_nodes_dec(n: int) -> list[Decimal]:
    return [Decimal(-1) + (Decimal(2) * Decimal(i)) / Decimal(n) for i in range(n + 1)]


# ---------------------------------------------------------------------------
# Polinomio interpolante global (Diferencias divididas de Newton + Horner)
# ---------------------------------------------------------------------------
def newton_dd_f64(xs: list[float], ys: list[float]) -> list[float]:
    n = len(xs)
    coef = list(ys)
    for j in range(1, n):
        for i in range(n - 1, j - 1, -1):
            coef[i] = (coef[i] - coef[i - 1]) / (xs[i] - xs[i - j])
    return coef


def newton_eval_f64(xs: list[float], coef: list[float], x: float) -> float:
    n = len(coef)
    acc = coef[n - 1]
    for i in range(n - 2, -1, -1):
        acc = acc * (x - xs[i]) + coef[i]
    return acc


def newton_dd_f32(xs: list[float], ys: list[float]) -> list[float]:
    n = len(xs)
    xs32 = [f32(v) for v in xs]
    coef = [f32(v) for v in ys]
    for j in range(1, n):
        for i in range(n - 1, j - 1, -1):
            num = f32_sub(coef[i], coef[i - 1])
            den = f32_sub(xs32[i], xs32[i - j])
            coef[i] = f32_div(num, den)
    return coef


def newton_eval_f32(xs: list[float], coef: list[float], x: float) -> float:
    n = len(coef)
    xf = f32(x)
    acc = f32(coef[n - 1])
    for i in range(n - 2, -1, -1):
        diff = f32_sub(xf, xs[i])
        acc = f32_add(f32_mul(acc, diff), coef[i])
    return acc


def barycentric_lagrange_f64(xs: list[float], ys: list[float], x: float) -> float:
    """Evaluación baricéntrica estable en Float64 para separar Runge del redondeo."""
    n = len(xs)
    weights = [((-1.0) ** j) * math.comb(n - 1, j) for j in range(n)]
    num = 0.0
    den = 0.0
    for j in range(n):
        diff = x - xs[j]
        if diff == 0.0:
            return ys[j]
        term = weights[j] / diff
        num += term * ys[j]
        den += term
    return num / den


# ---------------------------------------------------------------------------
# Splines cúbicos (Natural y Clamped) mediante algoritmo de Thomas O(n)
# ---------------------------------------------------------------------------
def solve_tridiagonal_f64(a: list[float], b: list[float], c: list[float], d: list[float]) -> list[float]:
    n = len(b)
    cp = [0.0] * n
    dp = [0.0] * n
    cp[0] = c[0] / b[0]
    dp[0] = d[0] / b[0]
    for i in range(1, n):
        denom = b[i] - a[i] * cp[i - 1]
        cp[i] = c[i] / denom if i < n - 1 else 0.0
        dp[i] = (d[i] - a[i] * dp[i - 1]) / denom
    x = [0.0] * n
    x[n - 1] = dp[n - 1]
    for i in range(n - 2, -1, -1):
        x[i] = dp[i] - cp[i] * x[i + 1]
    return x


def solve_tridiagonal_f32(a: list[float], b: list[float], c: list[float], d: list[float]) -> list[float]:
    n = len(b)
    cp = [0.0] * n
    dp = [0.0] * n
    cp[0] = f32_div(c[0], b[0])
    dp[0] = f32_div(d[0], b[0])
    for i in range(1, n):
        denom = f32_sub(b[i], f32_mul(a[i], cp[i - 1]))
        cp[i] = f32_div(c[i], denom) if i < n - 1 else 0.0
        dp[i] = f32_div(f32_sub(d[i], f32_mul(a[i], dp[i - 1])), denom)
    x = [0.0] * n
    x[n - 1] = dp[n - 1]
    for i in range(n - 2, -1, -1):
        x[i] = f32_sub(dp[i], f32_mul(cp[i], x[i + 1]))
    return x


def build_cubic_spline(
    xs: list[float],
    ys: list[float],
    mode: str,
    precision: str,
    fp_left: float = 0.0,
    fp_right: float = 0.0,
) -> list[tuple[float, float, float, float]]:
    """Devuelve lista de coeficientes (a_i, b_i, c_i, d_i) por cada subintervalo."""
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

    m = n + 1
    a = [cast(0.0)] * m
    b = [cast(0.0)] * m
    c = [cast(0.0)] * m
    rhs = [cast(0.0)] * m

    if mode == "natural":
        b[0] = cast(1.0)
        rhs[0] = cast(0.0)
        b[n] = cast(1.0)
        rhs[n] = cast(0.0)
    elif mode == "clamped":
        b[0] = mul(cast(2.0), h[0])
        c[0] = h[0]
        slope0 = div(sub(ys_p[1], ys_p[0]), h[0])
        rhs[0] = mul(cast(3.0), sub(slope0, cast(fp_left)))

        a[n] = h[n - 1]
        b[n] = mul(cast(2.0), h[n - 1])
        slopen = div(sub(ys_p[n], ys_p[n - 1]), h[n - 1])
        rhs[n] = mul(cast(3.0), sub(cast(fp_right), slopen))
    else:
        raise ValueError(f"Modo de spline desconocido: {mode}")

    for i in range(1, n):
        a[i] = h[i - 1]
        b[i] = mul(cast(2.0), add(h[i - 1], h[i]))
        c[i] = h[i]
        s_right = div(sub(ys_p[i + 1], ys_p[i]), h[i])
        s_left = div(sub(ys_p[i], ys_p[i - 1]), h[i - 1])
        rhs[i] = mul(cast(3.0), sub(s_right, s_left))

    c_vals = (solve_tridiagonal_f32 if is_f32 else solve_tridiagonal_f64)(a, b, c, rhs)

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
    return segments


def eval_spline(
    xs: list[float],
    segments: list[tuple[float, float, float, float]],
    x: float,
    precision: str,
) -> float:
    n = len(segments)
    idx = n - 1
    for i in range(n):
        if x <= xs[i + 1]:
            idx = i
            break
    a_i, b_i, c_i, d_i = segments[idx]
    if precision == "float32":
        dx = f32_sub(x, xs[idx])
        # Horner en Float32: a_i + dx*(b_i + dx*(c_i + dx*d_i))
        acc = f32_add(c_i, f32_mul(dx, d_i))
        acc = f32_add(b_i, f32_mul(dx, acc))
        return f32_add(a_i, f32_mul(dx, acc))
    dx = x - xs[idx]
    return a_i + dx * (b_i + dx * (c_i + dx * d_i))


def build_eval_grid(n_points: int = 2001) -> list[Decimal]:
    return [Decimal(-1) + (Decimal(2) * Decimal(k)) / Decimal(n_points - 1) for k in range(n_points)]


def error_metrics(approx_vals: list[float], exact_vals: list[Decimal]) -> tuple[float, float]:
    max_err = 0.0
    sq_sum = 0.0
    for a, ex in zip(approx_vals, exact_vals):
        if math.isnan(a) or math.isinf(a):
            return float("inf"), float("inf")
        err = abs(float(Decimal(str(a)) - ex))
        if err > max_err:
            max_err = err
        sq_sum += err * err
    rms = math.sqrt(sq_sum / len(exact_vals))
    return max_err, rms


def sanitize_metric(val: float) -> float | None:
    if math.isnan(val) or math.isinf(val):
        return None
    return val


def run_experiment() -> dict:
    grid_dec = build_eval_grid(2001)
    exact_grid = [runge_exact(x) for x in grid_dec]
    grid_f64 = [float(x) for x in grid_dec]

    fp_left_dec = runge_d1_exact(Decimal(-1))
    fp_right_dec = runge_d1_exact(Decimal(1))
    fpp_left_dec = runge_d2_exact(Decimal(-1))
    fpp_right_dec = runge_d2_exact(Decimal(1))

    convergence_rows: list[dict] = []
    sample_curves: dict[str, dict] = {}

    sample_grid_dec = build_eval_grid(201)
    sample_exact = [float(runge_exact(x)) for x in sample_grid_dec]
    sample_x = [float(x) for x in sample_grid_dec]

    for n in DEGREES:
        nodes_dec = equispaced_nodes_dec(n)
        nodes_f64 = [float(x) for x in nodes_dec]
        ys_dec = [runge_exact(x) for x in nodes_dec]
        ys_f64 = [float(y) for y in ys_dec]

        # 1. Polinomio global
        bary_vals_f64 = [barycentric_lagrange_f64(nodes_f64, ys_f64, x) for x in grid_f64]
        newton_coef_f64 = newton_dd_f64(nodes_f64, ys_f64)
        newton_vals_f64 = [newton_eval_f64(nodes_f64, newton_coef_f64, x) for x in grid_f64]

        newton_coef_f32 = newton_dd_f32(nodes_f64, ys_f64)
        newton_vals_f32 = [newton_eval_f32(nodes_f64, newton_coef_f32, x) for x in grid_f64]

        # 2. Spline Natural
        nat_seg_f64 = build_cubic_spline(nodes_f64, ys_f64, "natural", "float64")
        nat_vals_f64 = [eval_spline(nodes_f64, nat_seg_f64, x, "float64") for x in grid_f64]

        nat_seg_f32 = build_cubic_spline(nodes_f64, ys_f64, "natural", "float32")
        nat_vals_f32 = [eval_spline(nodes_f64, nat_seg_f32, x, "float32") for x in grid_f64]

        # 3. Spline Clamped
        cla_seg_f64 = build_cubic_spline(
            nodes_f64, ys_f64, "clamped", "float64", float(fp_left_dec), float(fp_right_dec)
        )
        cla_vals_f64 = [eval_spline(nodes_f64, cla_seg_f64, x, "float64") for x in grid_f64]

        cla_seg_f32 = build_cubic_spline(
            nodes_f64, ys_f64, "clamped", "float32", float(fp_left_dec), float(fp_right_dec)
        )
        cla_vals_f32 = [eval_spline(nodes_f64, cla_seg_f32, x, "float32") for x in grid_f64]

        bary_linf_f64, bary_l2_f64 = error_metrics(bary_vals_f64, exact_grid)
        newt_linf_f64, _ = error_metrics(newton_vals_f64, exact_grid)
        newt_linf_f32, newt_l2_f32 = error_metrics(newton_vals_f32, exact_grid)
        nat_linf_f64, nat_l2_f64 = error_metrics(nat_vals_f64, exact_grid)
        nat_linf_f32, nat_l2_f32 = error_metrics(nat_vals_f32, exact_grid)
        cla_linf_f64, cla_l2_f64 = error_metrics(cla_vals_f64, exact_grid)
        cla_linf_f32, cla_l2_f32 = error_metrics(cla_vals_f32, exact_grid)

        row = {
            "n": n,
            "h": round(2.0 / n, 10),
            "lagrange_f64_linf": sanitize_metric(bary_linf_f64),
            "newton_f64_linf": sanitize_metric(newt_linf_f64),
            "newton_f32_linf": sanitize_metric(newt_linf_f32),
            "natural_spline_f64_linf": sanitize_metric(nat_linf_f64),
            "natural_spline_f32_linf": sanitize_metric(nat_linf_f32),
            "clamped_spline_f64_linf": sanitize_metric(cla_linf_f64),
            "clamped_spline_f32_linf": sanitize_metric(cla_linf_f32),
            "lagrange_f64_rms": sanitize_metric(bary_l2_f64),
            "newton_f32_rms": sanitize_metric(newt_l2_f32),
            "natural_spline_f64_rms": sanitize_metric(nat_l2_f64),
            "natural_spline_f32_rms": sanitize_metric(nat_l2_f32),
            "clamped_spline_f64_rms": sanitize_metric(cla_l2_f64),
            "clamped_spline_f32_rms": sanitize_metric(cla_l2_f32),
        }
        convergence_rows.append(row)

        if n in SAMPLE_CURVE_DEGREES:
            sample_curves[str(n)] = {
                "n": n,
                "nodes_x": nodes_f64,
                "nodes_y": ys_f64,
                "x": sample_x,
                "exact": sample_exact,
                "lagrange_f64": [barycentric_lagrange_f64(nodes_f64, ys_f64, xv) for xv in sample_x],
                "newton_f32": [
                    sanitize_metric(newton_eval_f32(nodes_f64, newton_coef_f32, xv)) for xv in sample_x
                ],
                "natural_f64": [eval_spline(nodes_f64, nat_seg_f64, xv, "float64") for xv in sample_x],
                "clamped_f64": [eval_spline(nodes_f64, cla_seg_f64, xv, "float64") for xv in sample_x],
            }

    return {
        "metadata": {
            "module": "splines",
            "title": "Siluetas y Fenómeno de Runge: Polinomio Global vs. Splines Cúbicos",
            "function_tex": r"f(x) = \frac{1}{1 + 25x^2}",
            "domain": [-1, 1],
            "eval_grid_points": len(grid_dec),
            "reference_precision": "Decimal(80)",
            "exact_endpoints": {
                "f_prime_minus_1": float(fp_left_dec),
                "f_prime_plus_1": float(fp_right_dec),
                "f_second_minus_1": float(fpp_left_dec),
                "f_second_plus_1": float(fpp_right_dec),
            },
        },
        "convergence": convergence_rows,
        "sample_curves": sample_curves,
    }


def save_outputs(payload: dict) -> None:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    PUBLIC_DATA_DIR.mkdir(parents=True, exist_ok=True)

    json_path = OUT_DIR / "runge_splines.json"
    csv_path = OUT_DIR / "runge_splines.csv"

    with json_path.open("w", encoding="utf-8") as fh:
        json.dump(payload, fh, indent=2)

    rows = payload["convergence"]
    fieldnames = list(rows[0].keys())
    with csv_path.open("w", newline="", encoding="utf-8") as fh:
        writer = csv.DictWriter(fh, fieldnames=fieldnames)
        writer.writeheader()
        writer.writerows(rows)

    shutil.copy2(json_path, PUBLIC_DATA_DIR / "runge_splines.json")
    shutil.copy2(csv_path, PUBLIC_DATA_DIR / "runge_splines.csv")

    print(f"[OK] JSON guardado en {json_path} y sincronizado en {PUBLIC_DATA_DIR}")
    print(f"[OK] CSV  guardado en {csv_path} y sincronizado en {PUBLIC_DATA_DIR}")
    print("\nResumen de norma infinito ||f - p_n||_inf:")
    print(
        f"{'n':>4} | {'Lagrange f64':>13} | {'Newton f32':>13} | {'Nat Spl f64':>13} | {'Clamped f64':>13} | {'Clamped f32':>13}"
    )
    print("-" * 82)
    for r in rows:
        def fmt(v: float | None) -> str:
            return "OVERFLOW" if v is None else f"{v:.4e}"

        print(
            f"{r['n']:>4} | {fmt(r['lagrange_f64_linf']):>13} | {fmt(r['newton_f32_linf']):>13} | "
            f"{fmt(r['natural_spline_f64_linf']):>13} | {fmt(r['clamped_spline_f64_linf']):>13} | "
            f"{fmt(r['clamped_spline_f32_linf']):>13}"
        )


if __name__ == "__main__":
    result = run_experiment()
    save_outputs(result)
