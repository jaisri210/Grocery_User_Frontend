import { Link } from "react-router-dom";
import { useSettings } from "../context/SettingsContext";

export const Category = () => {
  const categories = useSettings().settings.categories || [];
  if (categories.length === 0) return null;

  return (
    <div className="px-4 md:px-6 bg-gray-100 w-full py-6">
      <h2 className="px-4 text-lg md:text-xl font-bold mb-6">Shop by Category</h2>
      <div className="flex md:grid grid-cols-6 gap-4 overflow-x-auto md:overflow-visible scrollbar-hide">
        {categories.map((cat) => (
          <Link
            key={cat.name}
            to={`/shop?category=${encodeURIComponent(cat.name)}`}
            className="min-w-[110px] md:min-w-0 flex flex-col items-center justify-center bg-white shadow rounded-xl p-4 hover:scale-105 transition"
          >
            <span className="text-3xl">{cat.emoji}</span>
            <p className="mt-2 text-xs md:text-sm font-medium text-center">{cat.name}</p>
          </Link>
        ))}
      </div>
    </div>
  );
};
