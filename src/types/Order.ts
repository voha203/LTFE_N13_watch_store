import type { CartItem } from './CartItem'

export type PaymentMethod = 'cod' | 'bank'

export interface ShippingInfo {
    fullName: string
    phone: string
    address: string
}

export interface Order {
    id: string
    userId: number
    items: CartItem[]
    subtotal: number
    discount: number
    total: number
    shipping: ShippingInfo
    paymentMethod: PaymentMethod
    status: string
    createdAt: string
}