import type { Coupon } from '../types/Coupon'

export function calcDiscount(coupon: Coupon, subtotal: number): number {
    const raw =
        coupon.type === 'percent'
            ? Math.round((subtotal * coupon.value) / 100)
            : coupon.value

    const capped =
        coupon.maxDiscount !== undefined ? Math.min(raw, coupon.maxDiscount) : raw
// > tiền sp
    return Math.min(capped, subtotal)
}