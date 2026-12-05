import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import type { CartItem } from '../../types/CartItem'
import type { Order, PaymentMethod, ShippingInfo } from '../../types/Order'
import type { RootState } from '../Store'
import { API_URL, NETWORK_ERROR } from '../../utils/api'

type Status = 'idle' | 'loading' | 'succeeded' | 'failed'

interface OrderState {
    orders: Order[]
    status: Status
    error: string | null
}

const initialState: OrderState = {
    orders: [],
    status: 'idle',
    error: null,
}

interface CreateOrderInput {
    userId: number
    items: CartItem[]
    shipping: ShippingInfo
    paymentMethod: PaymentMethod
    discount?: number
}

export const createOrder = createAsyncThunk<
    Order,
    CreateOrderInput,
    { rejectValue: string }
>('orders/create', async (input, { rejectWithValue }) => {
    const subtotal = input.items.reduce(
        (sum, item) => sum + item.price * item.quantity,
        0
    )
    const discount = input.discount ?? 0

    const order: Order = {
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

    try {
        const res = await fetch(`${API_URL}/orders`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(order),
        })
        if (!res.ok) return rejectWithValue('Đặt hàng thất bại')
        return (await res.json()) as Order
    } catch {
        return rejectWithValue(NETWORK_ERROR)
    }
})

export const fetchOrders = createAsyncThunk<
    Order[],
    number,
    { rejectValue: string }
>('orders/fetch', async (userId, { rejectWithValue }) => {
    try {
        const res = await fetch(
            `${API_URL}/orders?userId=${userId}&_sort=createdAt&_order=desc`
        )
        if (!res.ok) return rejectWithValue('Không tải được đơn hàng')
        return (await res.json()) as Order[]
    } catch {
        return rejectWithValue(NETWORK_ERROR)
    }
})

const orderSlice = createSlice({
    name: 'orders',
    initialState,
    reducers: {},
    extraReducers: (builder) => {
        builder
            .addCase(fetchOrders.pending, (state) => {
                state.status = 'loading'
                state.error = null
            })
            .addCase(fetchOrders.fulfilled, (state, action) => {
                state.status = 'succeeded'
                state.orders = action.payload
            })
            .addCase(fetchOrders.rejected, (state, action) => {
                state.status = 'failed'
                state.error = action.payload ?? 'Không tải được đơn hàng'
            })
            .addCase(createOrder.fulfilled, (state, action) => {
                state.orders.unshift(action.payload)
            })
    },
})

export default orderSlice.reducer

export const selectOrders = (state: RootState) => state.orders.orders
export const selectOrdersStatus = (state: RootState) => state.orders.status
export const selectOrdersError = (state: RootState) => state.orders.error