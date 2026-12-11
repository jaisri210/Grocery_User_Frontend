import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import { useSettings, assetUrl, API_URL } from "../context/SettingsContext";
import NotificationBell from "../components/NotificationBell";

const STATUS_STYLE = {
  Delivered: "bg-green-100 text-green-700",
  Shipped: "bg-blue-100 text-blue-700",
  Confirmed: "bg-indigo-100 text-indigo-700",
  Cancelled: "bg-red-100 text-red-700",
  "Awaiting Payment": "bg-orange-100 text-orange-700",
};
const STEPS = ["Pending", "Confirmed", "Shipped", "Delivered"];

export const MyOrders = () => {
  const { settings, money } = useSettings();
  const [orders, setOrders] = useState(null);

  useEffect(() => {
    axios
      .get(`${API_URL}/api/orders/myorders`, {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      })
      .then(({ data }) => setOrders(data))
      .catch(() => setOrders([]));
  }, []);

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 space-y-6">
      <h1 className="text-2xl font-bold text-gray-800">My Orders</h1>

      <NotificationBell
        variant="card"
        audience="customer"
        iconUrl={assetUrl(settings.store.logo)}
        title="Get order updates"
        text="We'll notify you when your order is confirmed, shipped and delivered."
      />

      {orders === null ? (
        <p className="text-gray-500 animate-pulse">Loading your orders...</p>
      ) : orders.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-xl border">
          <p className="text-gray-500">You haven't placed any orders yet.</p>
          <Link to="/shop" className="inline-block mt-4 bg-brand text-white px-6 py-2 rounded-btn hover:bg-brand-dark">
            Start shopping
          </Link>
        </div>
      ) : (
        orders.map((order) => {
          const status = order.status || "Pending";
          const step = STEPS.indexOf(status);
          return (
            <div key={order._id} className="bg-white border rounded-xl p-5 shadow-sm space-y-4">
              <div className="flex flex-wrap justify-between gap-2">
                <div>
                  <p className="font-semibold">Order #{order._id.slice(-8).toUpperCase()}</p>
                  <p className="text-xs text-gray-500">{new Date(order.createdAt).toLocaleString()}</p>
                </div>
                <div className="text-right">
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${STATUS_STYLE[status] || "bg-yellow-100 text-yellow-700"}`}>
                    {status}
                  </span>
                  <p className="font-bold mt-1">{money(order.totalPrice)}</p>
                </div>
              </div>

              {step >= 0 && (
                <div className="flex items-center">
                  {STEPS.map((s, i) => (
                    <div key={s} className="flex-1 flex flex-col items-center relative">
                      {i > 0 && (
                        <span className={`absolute top-2 right-1/2 w-full h-0.5 ${i <= step ? "bg-brand" : "bg-gray-200"}`} />
                      )}
                      <span className={`relative z-10 w-4 h-4 rounded-full ${i <= step ? "bg-brand" : "bg-gray-200"}`} />
                      <span className={`text-[11px] mt-1 ${i <= step ? "text-brand font-medium" : "text-gray-400"}`}>{s}</span>
                    </div>
                  ))}
                </div>
              )}

              <div className="text-sm text-gray-600 border-t pt-3 space-y-1">
                {order.items.map((item, i) => (
                  <div key={i} className="flex justify-between gap-2">
                    <span>{item.name} × {item.quantity}</span>
                    <span>{money(item.price * item.quantity)}</span>
                  </div>
                ))}
              </div>
              {!order.isPaid && order.paymentMethod !== "cod" && status !== "Cancelled" && (
                <p className="text-xs text-orange-600">Payment not yet confirmed.</p>
              )}
            </div>
          );
        })
      )}
    </div>
  );
};
