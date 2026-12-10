"""Simulador exacto de redondeo IEEE 754 binary32 (Float32) y binary64 (Float64).

Usa la librería estándar `struct` (redondeo al par más cercano de CPython/IEEE 754)
y `decimal` (80 dígitos) como referencia analítica libre de ruido de punto flotante.
"""

from __future__ import annotations

import math
import struct
from decimal import Decimal, getcontext

# Precisión de referencia de alta exactitud (80 dígitos decimales)
getcontext().prec = 80

F32_EPSILON: float = 2.0 ** -23  # ~1.1920929e-07
F64_EPSILON: float = 2.0 ** -52  # ~2.220446049250313e-16

PI_DEC = Decimal(
    "3.14159265358979323846264338327950288419716939937510"
    "58209749445923078164062862089986280348253421170679"
)
TWO_PI_DEC = Decimal(2) * PI_DEC


def dec_sin(x: Decimal) -> Decimal:
    """Seno en precisión Decimal(80) mediante reducción de rango y serie de Taylor."""
    r = x % TWO_PI_DEC
    if r > PI_DEC:
        r -= TWO_PI_DEC
    term = r
    total = r
    x2 = r * r
    k = 1
    eps = Decimal("1e-78")
    while abs(term) > eps:
        term = -term * x2 / Decimal((2 * k) * (2 * k + 1))
        total += term
        k += 1
    return total


def dec_cos(x: Decimal) -> Decimal:
    """Coseno en precisión Decimal(80) mediante reducción de rango y serie de Taylor."""
    r = x % TWO_PI_DEC
    if r > PI_DEC:
        r -= TWO_PI_DEC
    term = Decimal(1)
    total = Decimal(1)
    x2 = r * r
    k = 1
    eps = Decimal("1e-78")
    while abs(term) > eps:
        term = -term * x2 / Decimal((2 * k - 1) * (2 * k))
        total += term
        k += 1
    return total


def f32(x: float | Decimal) -> float:
    """Redondea un escalar al IEEE 754 binary32 más cercano."""
    val = float(x)
    if math.isnan(val):
        return float("nan")
    if math.isinf(val):
        return val
    try:
        return struct.unpack("!f", struct.pack("!f", val))[0]
    except OverflowError:
        return math.copysign(math.inf, val)


def f64(x: float | Decimal) -> float:
    """Convierte a IEEE 754 binary64."""
    return float(x)


def f32_add(a: float, b: float) -> float:
    return f32(f32(a) + f32(b))


def f32_sub(a: float, b: float) -> float:
    return f32(f32(a) - f32(b))


def f32_mul(a: float, b: float) -> float:
    return f32(f32(a) * f32(b))


def f32_div(a: float, b: float) -> float:
    bf = f32(b)
    if bf == 0.0:
        af = f32(a)
        if af == 0.0:
            return float("nan")
        return math.copysign(math.inf, af * (-1.0 if math.copysign(1.0, bf) < 0 else 1.0))
    return f32(f32(a) / bf)


def float_to_hex32(x: float) -> str:
    """Devuelve representación hexadecimal de los 32 bits IEEE 754."""
    packed = struct.pack("!f", f32(x))
    return "0x" + packed.hex().upper()


def dec_eval_poly_horner(coeffs_desc: list[Decimal], x: Decimal) -> Decimal:
    """Evalúa un polinomio dado en coeficientes de mayor a menor grado en Decimal."""
    acc = Decimal(0)
    for c in coeffs_desc:
        acc = acc * x + c
    return acc
