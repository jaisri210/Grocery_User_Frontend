import { Link, useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { useSettings, assetUrl } from "../context/SettingsContext";

export const ProductCard = ({ product }) => {
  const { addToCart } = useCart();
  const { money } = useSettings();
  const navigate = useNavigate();

  const handleAddClick = async (e) => {
    e.preventDefault();
    await addToCart(product, 1);
  };

  const handleBuyNow = async () => {
    const ok = await addToCart(product, 1);
    if (ok) navigate("/checkout");
  };

  return (
    <div className="bg-white shadow rounded-lg p-4 w-full max-w-[220px] transition-transform hover:scale-105">
      <Link to={`/product/${product._id}`}>
        <img src={assetUrl(product.image)} alt={product.name} className="w-full h-32 object-contain" />
        <h3 className="mt-2 font-medium truncate">{product.name}</h3>
        <p className="font-semibold text-brand">{money(product.price)}</p>
      </Link>
      <button
        onClick={handleAddClick}
        className="mt-2 w-full bg-brand text-white py-2 rounded-btn cursor-pointer hover:bg-brand-dark transition-colors"
      >
        Add to Cart
      </button>
      <button
        onClick={handleBuyNow}
        className="mt-2 w-full border border-brand text-brand py-2 rounded-btn cursor-pointer hover:bg-brand hover:text-white transition-colors"
      >
        <i className="fa-solid fa-bolt"></i> Buy Now
      </button>
    </div>
  );
};
