import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";

function ListingSearchBar({ filters, onChange }) {
  const [formState, setFormState] = useState(filters);
  const { t } = useTranslation();

  useEffect(() => {
    setFormState(filters);
  }, [filters]);

  const handleChange = (event) => {
    const nextState = {
      ...formState,
      [event.target.name]: event.target.value,
    };

    setFormState(nextState);
    onChange(nextState);
  };

  const handleReset = () => {
    const emptyFilters = {
      location: "",
      minPrice: "",
      maxPrice: "",
    };

    setFormState(emptyFilters);
    onChange(emptyFilters);
  };

  return (
    <div className="rounded-[30px] border border-white/10 bg-slate-950/80 p-5 shadow-[0_24px_80px_rgba(2,6,23,0.45)] backdrop-blur xl:p-6">
      {/* Prominent booking/search panel designed to keep the conversion path obvious. */}
      <div className="grid gap-4 lg:grid-cols-[2.2fr_1fr_1fr_auto] lg:items-end">
        <label className="block">
          <span className="mb-2 block text-xs font-semibold uppercase tracking-[0.28em] text-slate-400">
            {t("searchLocation")}
          </span>
          <input
            className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3.5 text-white outline-none transition placeholder:text-slate-500 focus:border-cyan-400 focus:bg-slate-900"
            name="location"
            onChange={handleChange}
            placeholder="Addis Ababa, Lalibela, Hawassa..."
            value={formState.location}
          />
        </label>

        <label className="block">
          <span className="mb-2 block text-xs font-semibold uppercase tracking-[0.28em] text-slate-400">
            {t("minPrice")}
          </span>
          <input
            className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3.5 text-white outline-none transition placeholder:text-slate-500 focus:border-cyan-400 focus:bg-slate-900"
            min="0"
            name="minPrice"
            onChange={handleChange}
            placeholder="50"
            type="number"
            value={formState.minPrice}
          />
        </label>

        <label className="block">
          <span className="mb-2 block text-xs font-semibold uppercase tracking-[0.28em] text-slate-400">
            {t("maxPrice")}
          </span>
          <input
            className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3.5 text-white outline-none transition placeholder:text-slate-500 focus:border-cyan-400 focus:bg-slate-900"
            min="0"
            name="maxPrice"
            onChange={handleChange}
            placeholder="450"
            type="number"
            value={formState.maxPrice}
          />
        </label>

        <button
          className="rounded-2xl bg-cyan-500 px-5 py-3.5 font-semibold text-slate-950 transition hover:bg-cyan-400"
          onClick={handleReset}
          type="button"
        >
          {t("reset")}
        </button>
      </div>
    </div>
  );
}

export default ListingSearchBar;
