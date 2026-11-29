import { memo, useCallback, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useAdmin } from "../../context/AdminContext";
import { useSidebar } from "../SIdebarContext";
import { Order } from "../../services/DataServices";
import { OrderDetailsModal } from "./OrderDetailsModal";
import { getPaymentStatus, paymentBadgeClass, paymentLabel, statusBadgeClass } from "../../utils/orderStatus";
import {
    MagnifyingGlassIcon,
    EyeIcon
} from "@heroicons/react/24/outline";
import { Price } from "../Tabular.tsx";

interface ListProps {
    orders: Order[];
    onView: (orderId: string) => void;
    onStatusChange: (orderId: string, status: Order['status']) => void;
}

const StatusSelect = ({ order, onStatusChange }: { order: Order; onStatusChange: ListProps['onStatusChange'] }) => (
    <select
        value={order.status}
        onChange={(e) => onStatusChange(order.id, e.target.value as Order['status'])}
        className={`text-sm px-3 py-1 rounded-full border ${statusBadgeClass(order.status)}`}
    >
        <option value="pending">Pending</option>
        <option value="processing">Processing</option>
        <option value="shipped">Shipped</option>
        <option value="delivered">Delivered</option>
        <option value="cancelled">Cancelled</option>
    </select>
);

// One card per order (phones and tablets)
const OrderCard = ({ order, onView, onStatusChange }: { order: Order } & Omit<ListProps, 'orders'>) => (
    <motion.div
        layout="position"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0, x: -48, transition: { duration: 0.18 } }}
        transition={{ duration: 0.3 }}
        className="p-4 border-b border-stone-200 bg-white"
    >
        <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
                <div className="text-sm font-medium text-slate-800">#{order.id.slice(-6)}</div>
                <div className="text-sm text-stone-600 truncate">{order.userName}</div>
                <div className="text-xs text-stone-500">
                    {order.books.length} item{order.books.length !== 1 ? 's' : ''} · {new Date(order.createdAt).toLocaleDateString()}
                </div>
                <span className={`inline-block mt-2 px-2 py-0.5 text-xs rounded-full ${paymentBadgeClass(getPaymentStatus(order))}`}>
                    Payment: {paymentLabel(getPaymentStatus(order))}
                </span>
            </div>
            <div className="text-sm font-bold text-rose-500 shrink-0"><Price value={order.total} /></div>
        </div>

        <div className="flex items-center justify-between mt-3">
            <StatusSelect order={order} onStatusChange={onStatusChange} />

            <motion.button
                onClick={() => onView(order.id)}
                aria-label="View order"
                className="p-2 rounded-full border-2 border-slate-700 text-slate-700 hover:bg-slate-100 cursor-pointer"
                whileTap={{ scale: 0.9 }}
            >
                <EyeIcon className="w-4 h-4" />
            </motion.button>
        </div>
    </motion.div>
);

// One table row per order (desktop)
const OrderRow = ({ order, index, onView, onStatusChange }: { order: Order; index: number } & Omit<ListProps, 'orders'>) => (
    <motion.tr
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0, transition: { duration: 0.15, delay: 0 } }}
        transition={{ delay: Math.min(index, 8) * 0.05 }}
        className="hover:bg-stone-50"
    >
        <td className="px-6 py-4">
            <div className="text-sm font-medium text-slate-800">#{order.id.slice(-6)}</div>
        </td>
        <td className="px-6 py-4">
            <div className="text-sm text-stone-600">{order.userName}</div>
        </td>
        <td className="px-6 py-4">
            <div className="text-sm text-stone-600">
                {order.books.length} item{order.books.length !== 1 ? 's' : ''}
            </div>
        </td>
        <td className="px-6 py-4">
            <div className="text-sm font-bold text-rose-500"><Price value={order.total} /></div>
        </td>
        <td className="px-6 py-4">
            <StatusSelect order={order} onStatusChange={onStatusChange} />
        </td>
        <td className="px-6 py-4">
            <span className={`inline-block px-3 py-1 text-sm rounded-full ${paymentBadgeClass(getPaymentStatus(order))}`}>
                {paymentLabel(getPaymentStatus(order))}
            </span>
        </td>
        <td className="px-6 py-4 text-sm text-stone-600">
            {new Date(order.createdAt).toLocaleDateString()}
        </td>
        <td className="px-6 py-4">
            <div className="flex space-x-2">
                <motion.button
                    onClick={() => onView(order.id)}
                    aria-label="View order"
                    className="p-2 rounded-full border-2 border-slate-700 text-slate-700 hover:bg-slate-100 cursor-pointer"
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                >
                    <EyeIcon className="w-4 h-4" />
                </motion.button>
            </div>
        </td>
    </motion.tr>
);

// Memoised: opening the details window changes state in the parent, and this list must not re-render for that
const OrdersList = memo(({ orders, onView, onStatusChange, isMobile }: ListProps & { isMobile: boolean }) => {
    if (isMobile) {
        return (
            <div className="relative">
                <AnimatePresence initial={false} mode="popLayout">
                    {orders.map((order) => (
                        <OrderCard key={order.id} order={order} onView={onView} onStatusChange={onStatusChange} />
                    ))}
                </AnimatePresence>
            </div>
        );
    }

    return (
        <div className="overflow-x-auto">
            <table className="w-full">
                <thead className="bg-stone-50">
                <tr>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700">Order ID</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700">Customer</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700">Items</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700">Total</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700">Status</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700">Payment</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700">Date</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-slate-700">Actions</th>
                </tr>
                </thead>
                <tbody className="divide-y divide-stone-200">
                <AnimatePresence initial={false}>
                    {orders.map((order, index) => (
                        <OrderRow key={order.id} order={order} index={index} onView={onView} onStatusChange={onStatusChange} />
                    ))}
                </AnimatePresence>
                </tbody>
            </table>
        </div>
    );
});

export const OrderManagement = () => {
    const { orders, updateOrder } = useAdmin();
    const { isMobile } = useSidebar();
    const [searchTerm, setSearchTerm] = useState("");
    const [viewingOrderId, setViewingOrderId] = useState<string | null>(null);

    const filteredOrders = useMemo(() => {
        const term = searchTerm.toLowerCase();
        return orders.filter(order =>
            order.userName.toLowerCase().includes(term) ||
            order.id.toLowerCase().includes(term) ||
            order.status.toLowerCase().includes(term)
        );
    }, [orders, searchTerm]);

    const handleStatusChange = useCallback((orderId: string, newStatus: Order['status']) => {
        updateOrder(orderId, { status: newStatus });
    }, [updateOrder]);

    const handleView = useCallback((orderId: string) => setViewingOrderId(orderId), []);

    return (
        <div className="space-y-6">
            {/* Header */}
            <div>
                <h2 className="text-2xl font-bold text-slate-800">Order Management</h2>
                <p className="text-stone-600">Manage customer orders and track status</p>
            </div>

            {/* Search Bar */}
            <div className="relative max-w-md">
                <MagnifyingGlassIcon className="w-5 h-5 text-slate-700 absolute left-3 top-1/2 transform -translate-y-1/2" />
                <input
                    type="text"
                    placeholder="Search orders..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 border-2 border-slate-700 rounded-full bg-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-rose-500 focus:border-transparent"
                />
            </div>

            {/* Orders */}
            <div className="bg-white rounded-xl shadow-lg overflow-hidden">
                <OrdersList
                    orders={filteredOrders}
                    onView={handleView}
                    onStatusChange={handleStatusChange}
                    isMobile={isMobile}
                />

                {/* Empty State */}
                {filteredOrders.length === 0 && (
                    <div className="text-center py-12">
                        <p className="text-xl text-gray-500">No orders found</p>
                        <p className="text-gray-400">No orders match your search criteria</p>
                    </div>
                )}
            </div>

            {/* Order Details Modal */}
            <AnimatePresence>
                {viewingOrderId && (
                    <OrderDetailsModal
                        orderId={viewingOrderId}
                        onClose={() => setViewingOrderId(null)}
                    />
                )}
            </AnimatePresence>
        </div>
    );
};
