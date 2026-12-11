import { Link } from "react-router-dom";
import { useSettings } from "../context/SettingsContext";

export const OffersBanner = () => {
  const { offer } = useSettings().settings;
  if (!offer?.enabled) return null;

  return (
    <div className="px-6 mt-8 mb-8">
      <div className="bg-gradient-to-r from-accent to-grad-to rounded-2xl p-4 md:p-6 flex flex-col md:flex-row items-center justify-between">
        <div className="text-white text-center p-4 md:text-left">
          <h3 className="text-lg md:text-2xl font-bold">{offer.title}</h3>
          <p className="mt-1 text-sm md:text-base">{offer.text}</p>
        </div>
        {offer.buttonText && (
          <Link to="/shop">
            <button className="mt-4 md:mt-0 bg-white text-brand font-semibold px-8 py-2 rounded-full cursor-pointer hover:bg-gray-100 transition">
              {offer.buttonText}
            </button>
          </Link>
        )}
      </div>
    </div>
  );
};
