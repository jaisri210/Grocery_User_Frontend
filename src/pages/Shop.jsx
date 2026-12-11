import { useState, useEffect, useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import { ProductCard } from "../components/ProductCard";
import axios from "axios";
import { useSettings, API_URL } from "../context/SettingsContext";

export const Shop = ({ searchQuery = "" }) => {
  const { settings, money } = useSettings();
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [priceRange, setPriceRange] = useState(null);
  const [sortBy, setSortBy] = useState("newest");
  const [loading, setLoading] = useState(true);

  const selectedCategory = searchParams.get("category") || "All";
  const setSelectedCategory = (cat) =>
    setSearchParams(cat === "All" ? {} : { category: cat });

  useEffect(() => {
    axios
      .get(`${API_URL}/api/products`)
      .then((res) => setProducts(res.data))
      .catch((err) => console.error("Failed to load products:", err))
      .finally(() => setLoading(false));
  }, []);

  const maxPrice = useMemo(
    () => Math.ceil(Math.max(0, ...products.map((p) => p.price || 0))),
    [products],
  );
  const limit = priceRange ?? maxPrice;

  // categories configured in admin + any extra used by products
  const categories = useMemo(() => {
    const names = (settings.categories || []).map((c) => c.name);
    products.forEach((p) => p.category && !names.includes(p.category) && names.push(p.category));
    return ["All", ...names];
  }, [settings.categories, products]);

  const filteredProducts = products
    .filter((p) => p.name.toLowerCase().includes(searchQuery.toLowerCase()))
    .filter((p) => selectedCategory === "All" || p.category === selectedCategory)
    .filter((p) => p.price <= limit)
    .sort((a, b) => {
      if (sortBy === "price-asc") return a.price - b.price;
      if (sortBy === "price-desc") return b.price - a.price;
      if (sortBy === "name") return a.name.localeCompare(b.name);
      return new Date(b.createdAt) - new Date(a.createdAt);
    });

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center p-20">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-accent"></div>
        <p className="mt-4 text-gray-500">Loading products...</p>
      </div>
    );
  }

  return (
    <div className="flex gap-6 px-4 md:px-6 py-6 max-w-7xl mx-auto">
      <aside className="w-64 hidden md:block flex-shrink-0">
        <h3 className="font-semibold mb-3 text-gray-700">Categories</h3>
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`block w-full text-left px-3 py-2 rounded mb-1 transition cursor-pointer ${
              selectedCategory === cat ? "bg-accent text-white" : "hover:bg-gray-100 text-gray-600"
            }`}
          >
            {cat}
          </button>
        ))}

        {maxPrice > 0 && (
          <>
            <h3 className="font-semibold mt-6 mb-2 text-gray-700">Price</h3>
            <input
              type="range"
              min="0"
              max={maxPrice}
              value={limit}
              onChange={(e) => setPriceRange(Number(e.target.value))}
              className="w-full accent-accent cursor-pointer"
            />
            <p className="text-sm mt-1 font-medium text-gray-600">Up to {money(limit)}</p>
          </>
        )}
      </aside>

      <main className="flex-1 min-w-0">
        <div className="flex justify-between items-center mb-4 gap-3">
          <h2 className="text-xl font-bold text-gray-800">
            {selectedCategory === "All" ? "Shop" : selectedCategory}
          </h2>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="border rounded-md px-3 py-1.5 outline-none focus:ring-2 focus:ring-accent bg-white text-sm"
          >
            <option value="newest">Newest</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="name">Name</option>
          </select>
        </div>

        {/* mobile category chips */}
        <div className="md:hidden flex gap-2 overflow-x-auto scrollbar-hide mb-4">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`whitespace-nowrap px-3 py-1 rounded-full text-sm border ${
                selectedCategory === cat ? "bg-accent text-white border-accent" : "bg-white text-gray-600"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {filteredProducts.length === 0 ? (
          <div className="text-center py-20 bg-gray-50 rounded-lg border-2 border-dashed">
            <p className="text-gray-500">No products found matching your criteria.</p>
            <button
              onClick={() => {
                setSelectedCategory("All");
                setPriceRange(null);
              }}
              className="mt-4 text-accent font-medium hover:underline cursor-pointer"
            >
              Clear all filters
            </button>
          </div>
        ) : (
          <div className="grid gap-6 grid-cols-1 min-[350px]:grid-cols-2 sm:grid-cols-3 lg:grid-cols-4">
            {filteredProducts.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        )}
      </main>
    </div>
  );
};
