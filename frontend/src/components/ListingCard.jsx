import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { formatCurrency } from "../utils/booking";

function ListingCard({ listing }) {
  const { t } = useTranslation();

  return (
    <article className="group overflow-hidden rounded-[28px] border border-white/10 bg-slate-950/75 shadow-[0_24px_80px_rgba(2,6,23,0.45)] transition duration-300 hover:-translate-y-1 hover:border-cyan-300/40 hover:shadow-[0_28px_90px_rgba(8,145,178,0.24)]">
      <div className="relative overflow-hidden">
        <img
          alt={listing.title}
          className="h-56 w-full object-cover transition duration-500 group-hover:scale-105"
          decoding="async"
          loading="lazy"
          src={listing.imageUrl}
        />
        <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-slate-950 via-slate-950/35 to-transparent" />
        <div className="absolute left-4 top-4 rounded-full border border-white/15 bg-slate-950/70 px-3 py-1 text-xs font-semibold uppercase tracking-[0.24em] text-cyan-200 backdrop-blur">
          Featured Stay
        </div>
      </div>

      <div className="space-y-4 p-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h3 className="text-xl font-semibold text-white">{listing.title}</h3>
            <p className="mt-1 text-sm text-cyan-300">{listing.location}</p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-right backdrop-blur">
            <p className="text-lg font-bold text-white">{formatCurrency(listing.pricePerNight)}</p>
            <span className="block text-[11px] font-medium uppercase tracking-[0.2em] text-slate-400">
              {t("perNight")}
            </span>
          </div>
        </div>

        <p className="line-clamp-3 text-sm leading-6 text-slate-300">{listing.description}</p>

        <div className="flex items-center justify-between gap-4 border-t border-white/10 pt-4 text-sm text-slate-400">
          <span>{t("hostedBy")} {listing.host?.name || "Unknown host"}</span>
          <Link
            className="rounded-xl bg-cyan-500 px-4 py-2 font-semibold text-slate-950 transition hover:bg-cyan-400"
            to={`/listings/${listing._id}`}
          >
            {t("viewStay")}
          </Link>
        </div>
      </div>
    </article>
  );
}

export default ListingCard;
