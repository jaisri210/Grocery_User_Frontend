import { Link, useLocation } from "react-router-dom";
import { CheckCircle } from "lucide-react";
import { useSettings, assetUrl } from "../context/SettingsContext";
import NotificationBell from "../components/NotificationBell";

const PAY_NOTE = {
  cod: "Please keep the amount ready when your order arrives.",
  upi: "We will confirm your order once your UPI payment is received.",
  bank: "We will confirm your order once your bank transfer is received.",
  razorpay: "Your payment was received.",
};

export const Success = () => {
  const { settings, money } = useSettings();
  const order = useLocation().state?.order;

  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4">
      <div className="bg-white border rounded-lg shadow-sm max-w-md w-full p-6 text-center">
        <div className="flex justify-center mb-4">
          <CheckCircle size={64} className="text-brand" />
        </div>
        <h1 className="text-2xl font-semibold mb-2">Order Placed Successfully!</h1>
        <p className="text-gray-600 mb-6">
          Thank you for shopping with <span className="font-medium">{settings.store.name}</span>.
          {order && PAY_NOTE[order.paymentMethod] ? ` ${PAY_NOTE[order.paymentMethod]}` : ""}
        </p>

        {order && (
          <div className="bg-gray-50 border rounded p-3 text-sm mb-6 space-y-1">
            <p>
              <span className="text-gray-500">Order ID:</span>{" "}
              <span className="font-mono font-medium">#{order._id.slice(-8).toUpperCase()}</span>
            </p>
            <p>
              <span className="text-gray-500">Total:</span>{" "}
              <span className="font-medium">{money(order.totalPrice)}</span>
            </p>
          </div>
        )}

        <NotificationBell
          variant="card"
          audience="customer"
          iconUrl={assetUrl(settings.store.logo)}
          title="Track this order"
          text="Get a notification when it's shipped and delivered."
          className="mb-6"
        />

        <div className="flex flex-col gap-3">
          <Link to="/orders" className="bg-brand text-white py-3 rounded-btn text-center hover:bg-brand-dark">
            View my orders
          </Link>
          <Link to="/" className="border border-brand text-brand py-3 rounded-btn text-center hover:bg-brand/10">
            Go to Home
          </Link>
          <Link to="/shop" className="border border-brand text-brand py-3 rounded-btn text-center hover:bg-brand/10">
            Continue Shopping
          </Link>
        </div>
      </div>
    </div>
  );
};
