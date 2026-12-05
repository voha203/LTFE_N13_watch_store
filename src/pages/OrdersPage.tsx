import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useAppDispatch, useAppSelector } from '../store/hooks'
import { selectUser } from '../store/slice/AuthSlice'
import {
    fetchOrders,
    selectOrders,
    selectOrdersError,
    selectOrdersStatus,
} from '../store/slice/OrderSlice'
import '../styles/orders.css'

const formatPrice = (value: number) => value.toLocaleString('vi-VN') + 'đ'

export default function OrdersPage() {
    const dispatch = useAppDispatch()
    const user = useAppSelector(selectUser)
    const allOrders = useAppSelector(selectOrders)
    const status = useAppSelector(selectOrdersStatus)
    const error = useAppSelector(selectOrdersError)
    const userId = user?.id

    useEffect(() => {
        if (userId !== undefined) dispatch(fetchOrders(userId))
    }, [dispatch, userId])

    const orders = allOrders.filter((o) => o.userId === userId)

    if (status === 'loading' && orders.length === 0) {
        return (
            <div className="orders-page orders-empty">
                <h1>Đơn hàng của tôi</h1>
                <p>Đang tải đơn hàng...</p>
            </div>
        )
    }

    if (status === 'failed') {
        return (
            <div className="orders-page orders-empty">
                <h1>Đơn hàng của tôi</h1>
                <p>{error}</p>
            </div>
        )
    }

    if (orders.length === 0) {
        return (
            <div className="orders-page orders-empty">
                <h1>Đơn hàng của tôi</h1>
                <p>Bạn chưa có đơn hàng nào.</p>
                <Link to="/products" className="orders-link">
                    Mua sắm ngay
                </Link>
            </div>
        )
    }

    return (
        <div className="orders-page">
            <h1>Đơn hàng của tôi</h1>

            {orders.map((order) => (
                <section key={order.id} className="order-card">
                    <header className="order-header">
                        <div>
                            <strong>Mã đơn: {order.id}</strong>
                            <p>{new Date(order.createdAt).toLocaleString('vi-VN')}</p>
                        </div>
                        <span className="order-status">{order.status}</span>
                    </header>

                    <ul className="order-items">
                        {order.items.map((item) => (
                            <li key={item.id}>
                                <span>
                                    {item.name} × {item.quantity}
                                </span>
                                <span>{formatPrice(item.price * item.quantity)}</span>
                            </li>
                        ))}
                    </ul>

                    <div className="order-footer">
                        <p>
                            Giao đến: {order.shipping.fullName}, {order.shipping.phone},{' '}
                            {order.shipping.address}
                        </p>
                        <p>
                            Thanh toán:{' '}
                            {order.paymentMethod === 'cod'
                                ? 'Khi nhận hàng (COD)'
                                : 'Chuyển khoản'}
                        </p>
                        {order.discount > 0 && <p>Giảm giá: -{formatPrice(order.discount)}</p>}
                        <p className="order-total">Tổng: {formatPrice(order.total)}</p>
                    </div>
                </section>
            ))}
        </div>
    )
}