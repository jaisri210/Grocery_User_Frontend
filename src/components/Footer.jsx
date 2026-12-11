import { Link } from "react-router-dom";
import { useSettings } from "../context/SettingsContext";

const SOCIAL_ICONS = {
  facebook: "fa-facebook",
  instagram: "fa-instagram",
  twitter: "fa-x-twitter",
  youtube: "fa-youtube",
};

export const Footer = () => {
  const { settings } = useSettings();
  const { store, categories = [] } = settings;
  const social = Object.entries(store.social || {}).filter(([, url]) => url);

  return (
    <footer className="bg-gradient-to-r from-grad-from to-grad-to text-white mt-12">
      <div className="max-w-7xl mx-auto px-6 py-10">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          <div>
            <h3 className="text-lg font-bold mb-2">{store.name}</h3>
            <p className="text-sm text-white/80">{store.description}</p>
            {social.length > 0 && (
              <div className="flex gap-3 mt-4 text-xl">
                {social.map(([key, url]) => (
                  <a key={key} href={url} target="_blank" rel="noreferrer" className="hover:opacity-80">
                    <i className={`fa-brands ${SOCIAL_ICONS[key]}`}></i>
                  </a>
                ))}
              </div>
            )}
          </div>

          <div>
            <h4 className="font-semibold mb-3">Quick Links</h4>
            <ul className="space-y-2 text-sm text-white/80">
              <li><Link className="hover:text-white" to="/">Home</Link></li>
              <li><Link className="hover:text-white" to="/shop">Shop</Link></li>
              <li><Link className="hover:text-white" to="/cart">Cart</Link></li>
              <li><Link className="hover:text-white" to="/orders">My Orders</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold mb-3">Categories</h4>
            <ul className="space-y-2 text-sm text-white/80">
              {categories.slice(0, 6).map((c) => (
                <li key={c.name}>
                  <Link className="hover:text-white" to={`/shop?category=${encodeURIComponent(c.name)}`}>
                    {c.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="font-semibold mb-3">Contact</h4>
            <div className="text-sm text-white/80 space-y-1">
              {store.address && <p>📍 {store.address}</p>}
              {store.hours && <p>🕒 {store.hours}</p>}
              {store.deliveryInfo && <p>🚚 {store.deliveryInfo}</p>}
              {store.phone && <p>📞 <a href={`tel:${store.phone}`} className="hover:text-white">{store.phone}</a></p>}
              {store.email && <p>✉️ <a href={`mailto:${store.email}`} className="hover:text-white">{store.email}</a></p>}
            </div>
          </div>
        </div>

        <div className="border-t border-white/20 my-6"></div>
        <div className="text-center text-sm text-white/70">
          © {new Date().getFullYear()} {store.name}. All rights reserved.
        </div>
      </div>

      {store.whatsapp && (
        <a
          href={`https://wa.me/${store.whatsapp.replace(/\D/g, "")}`}
          target="_blank"
          rel="noreferrer"
          title="Chat on WhatsApp"
          className="fixed bottom-5 right-5 bg-[#25d366] text-white w-14 h-14 rounded-full shadow-lg flex items-center justify-center text-3xl hover:scale-105 transition z-50"
        >
          <i className="fa-brands fa-whatsapp"></i>
        </a>
      )}
    </footer>
  );
};
