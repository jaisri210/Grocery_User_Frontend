import { useSettings } from "../context/SettingsContext";

export const TrustHighlights = () => {
  const highlights = useSettings().settings.highlights || [];
  if (highlights.length === 0) return null;

  return (
    <div className="px-4 mt-10">
      <div className="bg-white rounded-2xl shadow-sm p-6">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {highlights.map((item, i) => (
            <div key={i} className="flex flex-col items-center text-center rounded-xl p-4 transition-all duration-300 hover:-translate-y-1 hover:shadow-md">
              <span className="text-4xl mb-2">{item.icon}</span>
              <h4 className="font-semibold text-sm md:text-base">{item.title}</h4>
              <p className="text-xs md:text-sm text-gray-500 mt-1">{item.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
