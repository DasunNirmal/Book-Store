import { motion } from "framer-motion";
import { useAdmin } from "../../context/AdminContext";
import { useToast } from "../../context/ToastContext";
import { XMarkIcon } from "@heroicons/react/24/solid";
import { Order } from "../../services/DataServices";
import { OrderTracker } from "../OrderTracker";
import { OrderSummary } from "../OrderSummary";
import { ModalShell } from "./ModalShell";
import { formatDate } from "../../utils/format";
import {
    PaymentStatus,
    getPaymentStatus,
    paymentBadgeClass,
    paymentMethodLabel,
    statusBadgeClass
} from "../../utils/orderStatus";

interface OrderDetailsModalProps {
    orderId: string;
    onClose: () => void;
}

export const OrderDetailsModal = ({ orderId, onClose }: OrderDetailsModalProps) => {
    const { orders, books, updateOrder } = useAdmin();
    const { showToast } = useToast();
    // Read from context so the modal stays live if the status changes
    const order = orders.find(o => o.id === orderId);

    if (!order) return null;

    const payment = getPaymentStatus(order);
    // A delivered order that has not been paid for yet (cash on delivery) needs the admin to confirm payment
    const awaitingPayment = order.status === 'delivered' && payment === 'pending';

    const changePayment = (next: PaymentStatus) => {
        updateOrder(order.id, { paymentStatus: next });
        showToast(next === 'paid' ? 'Payment marked as paid' : `Payment set to ${next}`, 'success');
    };

    return (
        <ModalShell onClose={onClose}>
            <div className="p-4 sm:p-6">
                {/* Header */}
                <div className="flex justify-between items-start gap-3 mb-6">
                    <div className="min-w-0">
                        <h2 className="text-xl sm:text-2xl font-bold text-slate-800">Order #{order.id.slice(-6)}</h2>
                        <p className="text-stone-600 text-sm sm:text-base break-words">
                            {order.userName}{order.userEmail ? ` · ${order.userEmail}` : ''} · {formatDate(order.createdAt)}
                        </p>
                    </div>
                    <button
                        onClick={onClose}
                        aria-label="Close"
                        className="p-2 rounded-full bg-gray-100 hover:bg-gray-200 transition-colors shrink-0"
                    >
                        <XMarkIcon className="w-6 h-6 cursor-pointer text-gray-700" />
                    </button>
                </div>

                <div className="space-y-6">
                    {/* Status */}
                    <div className="flex items-center justify-between">
                        <span className="text-sm font-medium text-slate-700">Order status</span>
                        <select
                            value={order.status}
                            onChange={(e) => updateOrder(order.id, { status: e.target.value as Order['status'] })}
                            className={`text-sm px-3 py-1 rounded-full border cursor-pointer ${statusBadgeClass(order.status)}`}
                        >
                            <option value="pending">Pending</option>
                            <option value="processing">Processing</option>
                            <option value="shipped">Shipped</option>
                            <option value="delivered">Delivered</option>
                            <option value="cancelled">Cancelled</option>
                        </select>
                    </div>

                    <OrderTracker status={order.status} />

                    {/* Payment */}
                    <div className={`p-4 rounded-lg border-2 ${awaitingPayment ? 'border-rose-500 bg-rose-50' : 'border-stone-200 bg-stone-50'}`}>
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                            <div>
                                <p className="text-sm font-medium text-slate-700">Payment</p>
                                <p className="text-xs text-stone-600">{paymentMethodLabel(order.paymentMethod) || 'Method not recorded'}</p>
                            </div>

                            <div className="flex items-center gap-3">
                                <select
                                    value={payment}
                                    onChange={(e) => changePayment(e.target.value as PaymentStatus)}
                                    className={`text-sm px-3 py-1 rounded-full border cursor-pointer ${paymentBadgeClass(payment)}`}
                                >
                                    <option value="pending">Pending</option>
                                    <option value="paid">Paid</option>
                                    <option value="refunded">Refunded</option>
                                </select>

                                {awaitingPayment && (
                                    <motion.button
                                        type="button"
                                        onClick={() => changePayment('paid')}
                                        className="px-4 py-2 bg-rose-500 text-white text-sm rounded-full cursor-pointer hover:bg-rose-600 transition-colors"
                                        whileTap={{ scale: 0.95 }}
                                    >
                                        Mark as paid
                                    </motion.button>
                                )}
                            </div>
                        </div>
                        {awaitingPayment && (
                            <p className="text-xs text-rose-700 mt-3">
                                This order was delivered. Confirm the payment once it has been collected.
                            </p>
                        )}
                    </div>

                    <div className="border-t border-stone-200 pt-6">
                        <OrderSummary order={order} books={books} />
                    </div>
                </div>

                {/* Actions */}
                <div className="flex justify-end pt-6 mt-6 border-t border-stone-200">
                    <motion.button
                        type="button"
                        onClick={onClose}
                        className="px-6 py-3 border-2 border-slate-700 cursor-pointer text-slate-700 rounded-full hover:bg-slate-100 transition-colors"
                        whileTap={{ scale: 0.95 }}
                    >
                        Close
                    </motion.button>
                </div>
            </div>
        </ModalShell>
    );
};
