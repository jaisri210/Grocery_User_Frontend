import { Link } from "react-router-dom";
import { useSettings, assetUrl } from "../context/SettingsContext";

export const Hero = () => {
  const { settings } = useSettings();
  const hero = settings.hero || {};
  const img = hero.image ? assetUrl(hero.image) : "";

  return (
    <div className="w-full bg-gradient-to-r from-grad-from to-grad-to px-4 py-6 md:px-6 md:py-10">
      {img && (
        <div className="flex justify-center md:hidden mb-4">
          <img className="w-3/4" src={img} alt="" />
        </div>
      )}
      <div className="flex flex-col md:flex-row md:items-center">
        <div className={`w-full ${img ? "md:w-1/2" : ""} text-center md:text-left md:pl-12 lg:pl-20`}>
          <h1 className="text-2xl md:text-4xl text-white font-bold leading-snug max-w-xl">{hero.title}</h1>
          {hero.subtitle && <p className="mt-2 text-white font-semibold tracking-wide">{hero.subtitle}</p>}
          {hero.text && (
            <p className="mt-2 text-white/90 text-sm md:text-base max-w-md mx-auto md:mx-0">{hero.text}</p>
          )}
          {hero.buttonText && (
            <Link to="/shop">
              <button className="mt-4 px-6 py-3 bg-accent text-white rounded-full w-full md:w-auto cursor-pointer hover:brightness-95 transition shadow">
                {hero.buttonText}
              </button>
            </Link>
          )}
        </div>
        {img && (
          <div className="hidden md:flex w-1/2 justify-end md:pr-12 lg:pr-20">
            <img className="w-3/4 max-h-96 object-contain" src={img} alt="" />
          </div>
        )}
      </div>
    </div>
  );
};
