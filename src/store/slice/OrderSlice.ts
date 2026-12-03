import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import type { CartItem } from '../../types/CartItem'
import type { Order, PaymentMethod, ShippingInfo } from '../../types/Order'
import type { RootState } from '../Store'
import { loadFromStorage } from '../../utils/storage'

interface OrderState {
    orders: Order[]
}

const initialState: OrderState = {
    orders: loadFromStorage<Order[]>('orders', []),
}

const wait = (ms: number) =>
    new Promise<void>((resolve) => setTimeout(resolve, ms))

interface CreateOrderInput {
    userId: number
    items: CartItem[]
    shipping: ShippingInfo
    paymentMethod: PaymentMethod
    discount?: number
}

export const createOrder = createAsyncThunk<Order, CreateOrderInput>(
    'orders/create',
    async (input) => {
        await wait(800) // giả lập gửi đơn lên máy chủ
        const subtotal = input.items.reduce(
            (sum, item) => sum + item.price * item.quantity,
            0
        )
        const discount = input.discount ?? 0

        return {
            id: 'DH' + Date.now(),
            userId: input.userId,
            items: input.items,
            subtotal,
            discount,
            total: Math.max(subtotal - discount, 0),
            shipping: input.shipping,
            paymentMethod: input.paymentMethod,
            status: 'Đang xử lý',
            createdAt: new Date().toISOString(),
        }
    }
)

const orderSlice = createSlice({
    name: 'orders',
    initialState,
    reducers: {},
    extraReducers: (builder) => {
        builder.addCase(createOrder.fulfilled, (state, action) => {
            state.orders.unshift(action.payload) // đơn mới lên đầu danh sách
        })
    },
})

export default orderSlice.reducer

export const selectOrders = (state: RootState) => state.orders.orders