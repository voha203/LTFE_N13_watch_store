import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAppDispatch, useAppSelector } from '../store/hooks'
import {
    clearCart,
    selectCartItems,
    selectCartTotal,
} from '../store/slice/CartSlice'
import { selectUser } from '../store/slice/AuthSlice'
import { createOrder } from '../store/slice/OrderSlice'
import type { PaymentMethod } from '../types/Order'
import '../styles/checkout.css'
import { selectCoupon, selectDiscount, selectFinalTotal } from '../store/slice/CouponSlice'
type FormErrors = {
    fullName?: string
    phone?: string
    address?: string
}

const formatPrice = (value: number) => value.toLocaleString('vi-VN') + 'đ'
const PHONE_PATTERN = /^0\d{9}$/

export default function CheckoutPage() {
    const dispatch = useAppDispatch()
    const navigate = useNavigate()
    const user = useAppSelector(selectUser)
    const items = useAppSelector(selectCartItems)
    const total = useAppSelector(selectCartTotal)

    const [fullName, setFullName] = useState(user?.fullName ?? '')
    const [phone, setPhone] = useState('')
    const [address, setAddress] = useState('')
    const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cod')
    const [errors, setErrors] = useState<FormErrors>({})
    const [submitting, setSubmitting] = useState(false)
    const [serverError, setServerError] = useState('')
    const coupon = useAppSelector(selectCoupon)
    const discount = useAppSelector(selectDiscount)
    const finalTotal = useAppSelector(selectFinalTotal)
    function validate(): FormErrors {
        const newErrors: FormErrors = {}
        if (!fullName.trim()) newErrors.fullName = 'Vui lòng nhập họ tên'
        if (!phone.trim()) {
            newErrors.phone = 'Vui lòng nhập số điện thoại'
        } else if (!PHONE_PATTERN.test(phone)) {
            newErrors.phone = 'Số điện thoại gồm 10 số, bắt đầu bằng 0'
        }
        if (!address.trim()) newErrors.address = 'Vui lòng nhập địa chỉ giao hàng'
        return newErrors
    }

    async function handleSubmit(e: FormEvent<HTMLFormElement>) {
        e.preventDefault()
        if (!user) return
        const newErrors = validate()
        setErrors(newErrors)
        setServerError('')
        if (Object.keys(newErrors).length > 0) return

        setSubmitting(true)
        try {
            await dispatch(
                createOrder({
                    userId: user.id,
                    items,
                    shipping: { fullName, phone, address },
                    paymentMethod,
                    discount,
                })
            ).unwrap()
            dispatch(clearCart())
            navigate('/orders', { replace: true })
        } catch (err) {
        setServerError(typeof err === 'string' ? err : 'Đặt hàng thất bại, vui lòng thử lại')
        setSubmitting(false)
    }
    }

    if (items.length === 0) {
        return (
            <div className="checkout-page checkout-empty">
                <h1>Thanh toán</h1>
                <p>Giỏ hàng trống, chưa có gì để thanh toán.</p>
                <Link to="/products" className="checkout-btn">
                    Mua sắm ngay
                </Link>
            </div>
        )
    }

    return (
        <div className="checkout-page">
            <h1>Thanh toán</h1>

            <div className="checkout-layout">
                <form className="checkout-form" onSubmit={handleSubmit} noValidate>
                    <h2>Thông tin giao hàng</h2>

                    <div className="field">
                        <label htmlFor="fullName">Họ và tên</label>
                        <input
                            id="fullName"
                            value={fullName}
                            onChange={(e) => setFullName(e.target.value)}
                            className={errors.fullName ? 'input-error' : ''}
                        />
                        {errors.fullName && <p className="error">{errors.fullName}</p>}
                    </div>

                    <div className="field">
                        <label htmlFor="phone">Số điện thoại</label>
                        <input
                            id="phone"
                            value={phone}
                            onChange={(e) => setPhone(e.target.value)}
                            placeholder="0901234567"
                            className={errors.phone ? 'input-error' : ''}
                        />
                        {errors.phone && <p className="error">{errors.phone}</p>}
                    </div>

                    <div className="field">
                        <label htmlFor="address">Địa chỉ</label>
                        <textarea
                            id="address"
                            rows={3}
                            value={address}
                            onChange={(e) => setAddress(e.target.value)}
                            className={errors.address ? 'input-error' : ''}
                        />
                        {errors.address && <p className="error">{errors.address}</p>}
                    </div>

                    <h2>Phương thức thanh toán</h2>
                    <label className="payment-option">
                        <input
                            type="radio"
                            name="payment"
                            checked={paymentMethod === 'cod'}
                            onChange={() => setPaymentMethod('cod')}
                        />
                        Thanh toán khi nhận hàng (COD)
                    </label>
                    <label className="payment-option">
                        <input
                            type="radio"
                            name="payment"
                            checked={paymentMethod === 'bank'}
                            onChange={() => setPaymentMethod('bank')}
                        />
                        Chuyển khoản ngân hàng
                    </label>

                    {serverError && <p className="error server-error">{serverError}</p>}

                    <button type="submit" className="checkout-btn" disabled={submitting}>
                        {submitting ? 'Đang đặt hàng...' : 'Đặt hàng'}
                    </button>
                </form>

                <aside className="checkout-summary">
                    <h2>Đơn hàng của bạn</h2>
                    <ul>
                        {items.map((item) => (
                            <li key={item.id}>
                <span>
                  {item.name} × {item.quantity}
                </span>
                                <span>{formatPrice(item.price * item.quantity)}</span>
                            </li>
                        ))}
                    </ul>
                    <div className="checkout-row">
                        <span>Tạm tính</span>
                        <span>{formatPrice(total)}</span>
                    </div>
                    {discount > 0 && coupon && (
                        <div className="checkout-row checkout-discount">
                            <span>Giảm giá ({coupon.code})</span>
                            <span>−{formatPrice(discount)}</span>
                        </div>
                    )}
                    <div className="checkout-total">
                        <span>Tổng cộng</span>
                        <span>{formatPrice(finalTotal)}</span>
                    </div>
                </aside>
            </div>
        </div>
    )
}