import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import type { Coupon } from '../../types/Coupon'
import type { RootState } from '../Store'
import { API_URL, NETWORK_ERROR } from '../../utils/api'
import { calcDiscount } from '../../utils/coupon'
import { clearCart, selectCartTotal } from './CartSlice'

type Status = 'idle' | 'loading' | 'succeeded' | 'failed'

interface CouponState {
    coupon: Coupon | null
    status: Status
    error: string | null
}

const initialState: CouponState = {
    coupon: null,
    status: 'idle',
    error: null,
}

const formatPrice = (value: number) => value.toLocaleString('vi-VN') + 'đ'

export const applyCoupon = createAsyncThunk<
    Coupon,
    string,
    { state: RootState; rejectValue: string }
>('coupon/apply', async (rawCode, { getState, rejectWithValue }) => {
    const code = rawCode.trim().toUpperCase()
    if (!code) return rejectWithValue('Vui lòng nhập mã giảm giá')

    let res: Response
    try {
        res = await fetch(`${API_URL}/coupons?code=${encodeURIComponent(code)}`)
    } catch {
        return rejectWithValue(NETWORK_ERROR)
    }
    if (!res.ok) return rejectWithValue('Không kiểm tra được mã, vui lòng thử lại')

    const list: Coupon[] = await res.json()
    const coupon = list[0]
    if (!coupon) return rejectWithValue('Mã giảm giá không tồn tại')

    const subtotal = selectCartTotal(getState())
    if (subtotal < coupon.minOrder) {
        return rejectWithValue(
            `Mã ${coupon.code} chỉ áp dụng cho đơn từ ${formatPrice(coupon.minOrder)}`
        )
    }

    return coupon
})

const couponSlice = createSlice({
    name: 'coupon',
    initialState,
    reducers: {
        removeCoupon() {
            return initialState
        },
    },
    extraReducers: (builder) => {
        builder
            .addCase(applyCoupon.pending, (state) => {
                state.status = 'loading'
                state.error = null
            })
            .addCase(applyCoupon.fulfilled, (state, action) => {
                state.status = 'succeeded'
                state.coupon = action.payload
            })
            .addCase(applyCoupon.rejected, (state, action) => {
                state.status = 'failed'
                state.error = action.payload ?? 'Không áp dụng được mã'
            })
            .addCase(clearCart, () => initialState)
    },
})

export const { removeCoupon } = couponSlice.actions
export default couponSlice.reducer

export const selectCoupon = (state: RootState) => state.coupon.coupon
export const selectCouponStatus = (state: RootState) => state.coupon.status
export const selectCouponError = (state: RootState) => state.coupon.error

export const selectDiscount = (state: RootState) => {
    const coupon = state.coupon.coupon
    if (!coupon) return 0
    const subtotal = selectCartTotal(state)
    if (subtotal < coupon.minOrder) return 0
    return calcDiscount(coupon, subtotal)
}

export const selectFinalTotal = (state: RootState) =>
    Math.max(selectCartTotal(state) - selectDiscount(state), 0)