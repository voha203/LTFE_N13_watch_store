import { useState } from 'react'
import type { FormEvent } from 'react'
import { useAppDispatch, useAppSelector } from '../store/hooks'
import { selectCartTotal } from '../store/slice/CartSlice'
import {
    applyCoupon,
    removeCoupon,
    selectCoupon,
    selectCouponError,
    selectCouponStatus,
} from '../store/slice/CouponSlice'

const formatPrice = (value: number) => value.toLocaleString('vi-VN') + 'đ'

export default function CouponBox() {
    const dispatch = useAppDispatch()
    const coupon = useAppSelector(selectCoupon)
    const status = useAppSelector(selectCouponStatus)
    const error = useAppSelector(selectCouponError)
    const subtotal = useAppSelector(selectCartTotal)
    const [code, setCode] = useState('')

    async function handleSubmit(e: FormEvent<HTMLFormElement>) {
        e.preventDefault()
        const result = await dispatch(applyCoupon(code))
        if (applyCoupon.fulfilled.match(result)) setCode('')
    }

    if (coupon) {
        const notEnough = subtotal < coupon.minOrder
        return (
            <div className="coupon-box coupon-applied">
                <div>
                    <strong>{coupon.code}</strong>
                <p>{coupon.description}</p>
        {notEnough && (
            <p className="coupon-error">
                Đơn chưa đủ {formatPrice(coupon.minOrder)} nên mã tạm chưa được áp dụng
        </p>
        )}
        </div>
        <button type="button" onClick={() => dispatch(removeCoupon())}>
        Bỏ mã
        </button>
        </div>
    )
    }

    return (
        <form className="coupon-box" onSubmit={handleSubmit} noValidate>
    <label htmlFor="coupon-code">Mã giảm giá</label>
    <div className="coupon-row">
    <input
        id="coupon-code"
    value={code}
    onChange={(e) => setCode(e.target.value)}
    placeholder="VD: WATCH10"
    />
    <button type="submit" disabled={status === 'loading'}>
    {status === 'loading' ? 'Đang kiểm tra...' : 'Áp dụng'}
    </button>
    </div>
    {status === 'failed' && error && <p className="coupon-error">{error}</p>}
        </form>
    )
    }