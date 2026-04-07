import { lazy, Suspense } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link, useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import LanguageSwitcher from "../components/LanguageSwitcher";
import { api } from "../lib/api";
import { formatCurrency } from "../utils/booking";

const BookingWidget = lazy(() => import("../components/BookingWidget"));

const fetchListing = async (listingId) => {
  const { data } = await api.get(`/listings/${listingId}`);
  return data.listing;
};

function ListingDetailsPage() {
  const { listingId } = useParams();
  const { t } = useTranslation();
  const {
    data: listing,
    isLoading,
    isError,
    error,
  } = useQuery({
    queryKey: ["listing", listingId],
    queryFn: () => fetchListing(listingId),
  });

  if (isLoading) {
    return <main className="px-6 py-12 text-slate-300">Loading listing...</main>;
  }

  if (isError) {
    return <main className="px-6 py-12 text-rose-300">{error.message}</main>;
  }

  return (
    <main className="px-6 py-12">
      <div className="mx-auto max-w-6xl space-y-8">
        <div className="flex items-center justify-between gap-4">
          <Link
            className="inline-flex rounded-xl border border-white/15 px-4 py-2 text-sm font-semibold text-white transition hover:border-cyan-300 hover:text-cyan-200"
            to="/"
          >
            {t("backToListings")}
          </Link>
          <LanguageSwitcher />
        </div>

        <div className="grid gap-8 lg:grid-cols-[minmax(0,1.35fr)_380px]">
          <section className="overflow-hidden rounded-3xl border border-white/10 bg-slate-950/70 shadow-2xl shadow-cyan-950/20">
            <img
              alt={listing.title}
              className="h-80 w-full object-cover"
              decoding="async"
              src={listing.imageUrl}
            />
            <div className="space-y-5 p-8">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="text-sm uppercase tracking-[0.35em] text-cyan-300">
                    {t("stayDetails")}
                  </p>
                  <h1 className="mt-3 text-4xl font-bold text-white">{listing.title}</h1>
                  <p className="mt-2 text-lg text-slate-300">{listing.location}</p>
                </div>
                <div className="text-right">
                  <p className="text-3xl font-bold text-white">
                    {formatCurrency(listing.pricePerNight)}
                  </p>
                  <p className="text-sm text-slate-400">{t("perNight")}</p>
                </div>
              </div>

              <p className="text-base leading-7 text-slate-300">{listing.description}</p>

              <div className="rounded-2xl border border-white/10 bg-slate-900/50 p-5 text-sm text-slate-300">
                {t("hostedBy")} <span className="font-semibold text-white">{listing.host?.name}</span>
              </div>
            </div>
          </section>

          <Suspense fallback={<div className="rounded-3xl border border-white/10 bg-slate-950/70 p-6 text-slate-300">Loading...</div>}>
            <BookingWidget listing={listing} />
          </Suspense>
        </div>
      </div>
    </main>
  );
}

export default ListingDetailsPage;
