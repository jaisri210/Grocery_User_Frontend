import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { useSettings, assetUrl } from "../context/SettingsContext";
import { useCart } from "../context/CartContext";
import NotificationBell from "./NotificationBell";
import { disablePush } from "../lib/push";

export const Header = ({ searchQuery, setSearchQuery }) => {
  const navigate = useNavigate();
  const { settings } = useSettings();
  const { cartItems } = useCart();
  const token = localStorage.getItem("token");
  const cartCount = cartItems.reduce((n, i) => n + (i.productId ? i.quantity : 0), 0);

  const handleLogout = async () => {
    // stop this device getting the previous customer's order alerts
    await disablePush("customer").catch(() => {});
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    toast.success("Logged out successfully");
    window.location.href = "/login";
  };

  return (
    <>
      {settings.announcement?.enabled && settings.announcement.text && (
        <div className="bg-brand text-white text-center text-sm py-2 px-4">
          {settings.announcement.text}
        </div>
      )}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-2 shrink-0">
            {settings.store.logo ? (
              <img
                className="h-10 sm:h-12 w-auto max-w-[160px] object-contain"
                src={assetUrl(settings.store.logo)}
                alt={settings.store.name}
              />
            ) : (
              <span className="text-xl font-bold text-brand">{settings.store.name}</span>
            )}
          </Link>

          <div className="hidden md:flex flex-1 justify-center">
            <div className="w-full max-w-md flex items-center border rounded-full px-4 py-2">
              <i className="fa-solid fa-magnifying-glass text-gray-400"></i>
              <input
                type="text"
                placeholder="Search for products..."
                className="ml-3 w-full outline-none text-sm"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  if (window.location.pathname !== "/shop") navigate("/shop");
                }}
              />
            </div>
          </div>

          <div className="flex items-center gap-5 text-brand">
            <Link title="Shop" to="/shop">
              <i className="fa-solid fa-store text-xl hover:opacity-80"></i>
            </Link>
            <Link title="Cart" to="/cart" className="relative">
              <i className="fa-solid fa-cart-shopping text-xl hover:opacity-80"></i>
              {cartCount > 0 && (
                <span className="absolute -top-2 -right-3 bg-accent text-white text-[10px] font-bold rounded-full min-w-[18px] h-[18px] flex items-center justify-center px-1">
                  {cartCount}
                </span>
              )}
            </Link>
            {token && (
              <>
                <Link title="My orders" to="/orders">
                  <i className="fa-solid fa-box text-xl hover:opacity-80"></i>
                </Link>
                <NotificationBell audience="customer" iconUrl={assetUrl(settings.store.logo)} />
              </>
            )}
            {token ? (
              <button onClick={handleLogout} title="Logout" className="hover:text-red-600 transition-colors cursor-pointer">
                <i className="fa-solid fa-right-from-bracket text-xl"></i>
              </button>
            ) : (
              <Link title="Login" to="/login">
                <i className="fa-solid fa-user text-xl hover:opacity-80"></i>
              </Link>
            )}
          </div>
        </div>

        {/* mobile search */}
        <div className="md:hidden px-4 pb-3">
          <div className="flex items-center border rounded-full px-4 py-2">
            <i className="fa-solid fa-magnifying-glass text-gray-400"></i>
            <input
              type="text"
              placeholder="Search for products..."
              className="ml-3 w-full outline-none text-sm"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                if (window.location.pathname !== "/shop") navigate("/shop");
              }}
            />
          </div>
        </div>
      </header>
    </>
  );
};
