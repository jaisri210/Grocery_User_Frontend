import { useState } from "react";
import { useCart } from "../context/CartContext";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import toast from "react-hot-toast";
import { useSettings, assetUrl, API_URL } from "../context/SettingsContext";

const loadRazorpay = () =>
  new Promise((resolve) => {
    if (window.Razorpay) return resolve(true);
    const s = document.createElement("script");
    s.src = "https://checkout.razorpay.com/v1/checkout.js";
    s.onload = () => resolve(true);
    s.onerror = () => resolve(false);
    document.body.appendChild(s);
  });

const FIELDS = [
  { name: "fullName", label: "Full name", required: true },
  { name: "phone", label: "Phone number", required: true, type: "tel" },
  { name: "address", label: "Address (house, street, area)", required: true, wide: true },
  { name: "city", label: "City", required: true },
  { name: "state", label: "State" },
  { name: "postalCode", label: "PIN / Postal code" },
];

export const Checkout = () => {
  const { cartItems, setCartItems } = useCart();
  const { settings, money, loading: settingsLoading } = useSettings();
  const navigate = useNavigate();
  const pay = settings.payments || {};

  const methods = [
    pay.cod?.enabled && { id: "cod", label: pay.cod.label || "Cash on Delivery", icon: "fa-money-bill-wave", desc: "Pay when your order arrives." },
    pay.razorpay?.enabled && { id: "razorpay", label: "Pay Online", icon: "fa-credit-card", desc: "UPI, cards, net banking & wallets (secured by Razorpay)." },
    pay.upi?.enabled && { id: "upi", label: "UPI Transfer", icon: "fa-qrcode", desc: "Scan the QR or pay to our UPI ID." },
    pay.bank?.enabled && { id: "bank", label: "Bank Transfer", icon: "fa-building-columns", desc: "Transfer to our bank account." },
  ].filter(Boolean);

  const [address, setAddress] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("lastAddress")) || {};
    } catch {
      return {};
    }
  });
  const [chosenMethod, setPaymentMethod] = useState("");
  const [paymentReference, setPaymentReference] = useState("");
  const [loading, setLoading] = useState(false);

  // default to the first enabled method
  const paymentMethod = methods.some((m) => m.id === chosenMethod)
    ? chosenMethod
    : methods[0]?.id || "";

  if (settingsLoading && !settings.store?.name) return <div className="p-10">Loading...</div>;

  const validItems = cartItems.filter((i) => i.productId);
  const subtotal = validItems.reduce((s, i) => s + (i.productId.price || 0) * i.quantity, 0);
  const freeAbove = settings.freeDeliveryAbove || 0;
  const shipping = freeAbove > 0 && subtotal >= freeAbove ? 0 : settings.deliveryCharge || 0;
  const taxAmount = (subtotal * (settings.tax || 0)) / 100;
  const total = subtotal + shipping + taxAmount;

  const handleInputChange = (e) => setAddress({ ...address, [e.target.name]: e.target.value });

  const finish = (order) => {
    setCartItems([]);
    localStorage.setItem("lastAddress", JSON.stringify(address));
    navigate("/success", { state: { order } });
  };

  const handlePlaceOrder = async () => {
    if (validItems.length === 0) return toast.error("Your cart is empty");
    if (subtotal < (settings.minOrderAmount || 0))
      return toast.error(`Minimum order amount is ${money(settings.minOrderAmount)}`);
    const missing = FIELDS.find((f) => f.required && !String(address[f.name] || "").trim());
    if (missing) return toast.error(`Please enter your ${missing.label.toLowerCase()}`);
    if (!paymentMethod) return toast.error("Please choose a payment method");

    const token = localStorage.getItem("token");
    if (!token) {
      toast.error("Please login first");
      return navigate("/login");
    }
    const auth = { headers: { Authorization: `Bearer ${token}` } };

    setLoading(true);
    try {
      const { data } = await axios.post(
        `${API_URL}/api/orders`,
        {
          shippingAddress: [address.fullName, address.address, address.city, address.state, address.postalCode]
            .filter(Boolean)
            .join(", "),
          phone: address.phone,
          paymentMethod,
          paymentReference,
        },
        auth,
      );

      if (paymentMethod !== "razorpay") {
        toast.success("Order placed successfully!");
        return finish(data.order);
      }

      if (!(await loadRazorpay())) {
        setLoading(false);
        return toast.error("Could not load payment window. Check your internet connection.");
      }

      const rz = data.razorpay;
      const checkout = new window.Razorpay({
        key: rz.keyId,
        amount: rz.amount,
        currency: rz.currency,
        order_id: rz.orderId,
        name: rz.storeName,
        image: settings.store.logo ? assetUrl(settings.store.logo) : undefined,
        prefill: { name: address.fullName, contact: address.phone },
        theme: { color: settings.theme?.primary },
        handler: async (response) => {
          try {
            const verified = await axios.post(
              `${API_URL}/api/orders/${data.order._id}/verify-payment`,
              response,
              auth,
            );
            toast.success("Payment successful!");
            finish(verified.data.order);
          } catch {
            toast.error("Payment could not be verified. Please contact us.");
            setLoading(false);
          }
        },
        modal: { ondismiss: () => setLoading(false) },
      });
      checkout.on("payment.failed", () => toast.error("Payment failed. Please try again."));
      checkout.open();
    } catch (error) {
      toast.error(error.response?.data?.message || "Order failed");
      setLoading(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-10">
      <nav className="text-sm text-gray-500 mb-6">
        <Link to="/" className="text-brand hover:underline">Home</Link> /{" "}
        <Link to="/cart" className="text-brand hover:underline">Cart</Link> / Checkout
      </nav>

      <h1 className="text-3xl font-bold mb-8 text-gray-800">Checkout</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          <section className="bg-white border rounded-xl p-6 shadow-sm">
            <h2 className="text-xl font-semibold mb-6 border-b pb-2">Delivery Address</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {FIELDS.map((f) => (
                <label key={f.name} className={`text-sm font-medium text-gray-700 ${f.wide ? "md:col-span-2" : ""}`}>
                  {f.label} {f.required && <span className="text-red-500">*</span>}
                  <input
                    name={f.name}
                    type={f.type || "text"}
                    value={address[f.name] || ""}
                    onChange={handleInputChange}
                    className="mt-1 w-full border p-3 rounded-lg focus:ring-2 focus:ring-brand outline-none font-normal"
                  />
                </label>
              ))}
            </div>
          </section>

          <section className="bg-white border rounded-xl p-6 shadow-sm">
            <h2 className="text-xl font-semibold mb-6 border-b pb-2">Payment Method</h2>

            {methods.length === 0 ? (
              <p className="text-red-600">Online ordering is currently unavailable. Please contact the store.</p>
            ) : (
              <div className="space-y-3">
                {methods.map((m) => (
                  <div
                    key={m.id}
                    onClick={() => setPaymentMethod(m.id)}
                    className={`border-2 rounded-xl p-4 cursor-pointer transition ${
                      paymentMethod === m.id ? "border-brand bg-brand/5" : "border-gray-100 hover:border-gray-300"
                    }`}
                  >
                    <div className="flex items-center gap-3 font-semibold">
                      <input type="radio" readOnly checked={paymentMethod === m.id} className="accent-brand" />
                      <i className={`fa-solid ${m.icon} text-brand w-5`}></i>
                      {m.label}
                    </div>
                    <p className="text-sm text-gray-500 ml-12 mt-1">{m.desc}</p>

                    {paymentMethod === "upi" && m.id === "upi" && (
                      <div className="ml-12 mt-4 space-y-3 text-sm">
                        {pay.upi.qrImage && (
                          <img src={assetUrl(pay.upi.qrImage)} alt="UPI QR" className="w-44 h-44 object-contain border rounded-lg bg-white" />
                        )}
                        {pay.upi.upiId && (
                          <p>
                            UPI ID: <span className="font-mono font-semibold select-all">{pay.upi.upiId}</span>
                            {pay.upi.payeeName && <> ({pay.upi.payeeName})</>}
                          </p>
                        )}
                        {pay.upi.upiId && (
                          <a
                            className="inline-block md:hidden bg-brand text-white px-4 py-2 rounded-btn"
                            href={`upi://pay?pa=${encodeURIComponent(pay.upi.upiId)}&pn=${encodeURIComponent(pay.upi.payeeName || settings.store.name)}&am=${total.toFixed(2)}&cu=INR`}
                          >
                            Open UPI app to pay {money(total)}
                          </a>
                        )}
                        <ReferenceInput value={paymentReference} onChange={setPaymentReference} label="UPI transaction ID (after paying)" />
                      </div>
                    )}

                    {paymentMethod === "bank" && m.id === "bank" && (
                      <div className="ml-12 mt-4 text-sm space-y-1">
                        {pay.bank.accountName && <p>Account name: <b>{pay.bank.accountName}</b></p>}
                        {pay.bank.accountNumber && <p>Account number: <b className="font-mono select-all">{pay.bank.accountNumber}</b></p>}
                        {pay.bank.ifsc && <p>IFSC: <b className="font-mono select-all">{pay.bank.ifsc}</b></p>}
                        {pay.bank.bankName && <p>Bank: <b>{pay.bank.bankName}</b></p>}
                        {pay.bank.instructions && <p className="text-gray-500 pt-1">{pay.bank.instructions}</p>}
                        <ReferenceInput value={paymentReference} onChange={setPaymentReference} label="Transaction reference (after paying)" />
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>

        <aside>
          <div className="bg-white border rounded-xl p-6 shadow-md sticky top-6">
            <h2 className="text-xl font-bold mb-6">Order Summary</h2>
            {validItems.map((item) => (
              <div key={item.productId._id} className="flex justify-between text-sm mb-2 gap-2">
                <span>{item.productId.name} × {item.quantity}</span>
                <span>{money(item.productId.price * item.quantity)}</span>
              </div>
            ))}

            <div className="border-t pt-4 space-y-2">
              <div className="flex justify-between"><span>Subtotal</span><span>{money(subtotal)}</span></div>
              <div className="flex justify-between">
                <span>Delivery</span><span>{shipping === 0 ? "Free" : money(shipping)}</span>
              </div>
              {settings.tax > 0 && (
                <div className="flex justify-between"><span>Tax ({settings.tax}%)</span><span>{money(taxAmount)}</span></div>
              )}
              <div className="flex justify-between text-xl font-black border-t pt-3">
                <span>Total</span><span>{money(total)}</span>
              </div>
            </div>

            <button
              onClick={handlePlaceOrder}
              disabled={loading || methods.length === 0}
              className="w-full bg-brand text-white py-4 mt-8 rounded-xl font-bold text-lg hover:bg-brand-dark transition disabled:opacity-50 cursor-pointer"
            >
              {loading ? "Processing..." : paymentMethod === "razorpay" ? `Pay ${money(total)}` : "Place Order"}
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
};

const ReferenceInput = ({ value, onChange, label }) => (
  <label className="block pt-2">
    <span className="text-gray-600">{label}</span>
    <input
      value={value}
      onClick={(e) => e.stopPropagation()}
      onChange={(e) => onChange(e.target.value)}
      className="mt-1 w-full border p-2 rounded-lg outline-none focus:ring-2 focus:ring-brand"
      placeholder="Optional – helps us confirm your payment faster"
    />
  </label>
);
