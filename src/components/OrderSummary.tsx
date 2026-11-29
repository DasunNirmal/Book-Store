import { BookOpenIcon } from "@heroicons/react/24/outline";
import { Book, Order } from "../services/DataServices.ts";
import { getPaymentStatus, paymentBadgeClass, paymentLabel, paymentMethodLabel } from "../utils/orderStatus.ts";
import { Price } from "./Tabular.tsx";

interface OrderSummaryProps {
    order: Order;
    books: Book[];
}

export const OrderSummary = ({ order, books }: OrderSummaryProps) => {

    const subtotal = order.books.reduce((sum, item) => sum + item.price * item.quantity, 0);
    // Orders placed before shipping was saved: work it out from the total
    const shipping = order.shipping ?? Math.max(Math.round((order.total - subtotal) * 100) / 100, 0);

    return (
        <div className="space-y-6">
            {/* Items */}
            <div className="divide-y divide-stone-200">
                {order.books.map((item) => {
                    const book = books.find(b => b.id === item.bookId);
                    return (
                        <div key={item.bookId} className="flex items-center justify-between py-3">
                            <div className="flex items-center">
                                {book ? (
                                    <div
                                        className="w-12 h-16 rounded bg-cover bg-center mr-4 shadow-sm"
                                        style={{ backgroundImage: `url('${book.image}')` }}
                                    />
                                ) : (
                                    <div className="w-12 h-16 rounded bg-stone-100 flex items-center justify-center mr-4">
                                        <BookOpenIcon className="w-6 h-6 text-stone-400" />
                                    </div>
                                )}
                                <div>
                                    <p className="text-sm font-medium text-slate-800">{item.title}</p>
                                    <p className="text-xs text-stone-500">
                                        Qty: {item.quantity} × <Price value={item.price} />
                                    </p>
                                </div>
                            </div>
                            <span className="text-sm font-medium text-slate-800">
                                <Price value={item.price * item.quantity} />
                            </span>
                        </div>
                    );
                })}
            </div>

            {/* Totals */}
            <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                    <span className="text-stone-600">Subtotal</span>
                    <span><Price value={subtotal} /></span>
                </div>
                {shipping > 0 && (
                    <div className="flex justify-between">
                        <span className="text-stone-600">Shipping</span>
                        <span><Price value={shipping} /></span>
                    </div>
                )}
                <div className="flex justify-between font-bold text-lg border-t border-stone-200 pt-3">
                    <span>Total</span>
                    <span className="text-rose-500"><Price value={order.total} /></span>
                </div>
            </div>

            {/* Delivery + payment */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-3 bg-stone-100 rounded-lg">
                    <p className="text-xs font-medium text-stone-500 mb-1">Delivery address</p>
                    <p className="text-sm text-slate-800">{order.shippingAddress || '—'}</p>
                </div>
                <div className="p-3 bg-stone-100 rounded-lg">
                    <p className="text-xs font-medium text-stone-500 mb-1">Payment</p>
                    <div className="flex flex-wrap items-center gap-2">
                        <p className="text-sm text-slate-800">{paymentMethodLabel(order.paymentMethod) || '—'}</p>
                        <span className={`px-2 py-0.5 text-xs rounded-full ${paymentBadgeClass(getPaymentStatus(order))}`}>
                            {paymentLabel(getPaymentStatus(order))}
                        </span>
                    </div>
                </div>
            </div>
        </div>
    );
};
