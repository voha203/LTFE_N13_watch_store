export type CouponType = 'percent' | 'fixed'

export interface Coupon {
    id: number
    code: string
    type: CouponType
    value: number
    minOrder: number
    maxDiscount?: number
    description: string
}