import { useQuery } from "@tanstack/react-query";
import { useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { api } from "../lib/api";
import ListingCard from "./ListingCard";
import ListingSearchBar from "./ListingSearchBar";

const buildFilters = (searchParams) => ({
  location: searchParams.get("location") || "",
  minPrice: searchParams.get("minPrice") || "",
  maxPrice: searchParams.get("maxPrice") || "",
});

const fetchListings = async (filters) => {
  const { data } = await api.get("/listings", {
    params: {
      ...(filters.location ? { location: filters.location } : {}),
      ...(filters.minPrice ? { minPrice: filters.minPrice } : {}),
      ...(filters.maxPrice ? { maxPrice: filters.maxPrice } : {}),
    },
  });

  return data.listings;
};

function ListingSkeleton() {
  return (
    <div className="overflow-hidden rounded-[28px] border border-white/10 bg-slate-950/75 p-0 shadow-[0_24px_80px_rgba(2,6,23,0.35)]">
      <div className="h-56 animate-pulse bg-white/8" />
      <div className="space-y-4 p-6">
        <div className="h-6 w-2/3 animate-pulse rounded-full bg-white/8" />
        <div className="h-4 w-1/3 animate-pulse rounded-full bg-white/8" />
        <div className="h-4 w-full animate-pulse rounded-full bg-white/8" />
        <div className="h-4 w-5/6 animate-pulse rounded-full bg-white/8" />
        <div className="h-11 w-full animate-pulse rounded-2xl bg-white/8" />
      </div>
    </div>
  );
}

function ListingGallery() {
  const [searchParams, setSearchParams] = useSearchParams();
  const filters = buildFilters(searchParams);
  const { t } = useTranslation();
  const {
    data: listings = [],
    isLoading,
    isError,
    error,
  } = useQuery({
    queryKey: ["listings", filters],
    queryFn: () => fetchListings(filters),
  });

  const handleFilterChange = (nextFilters) => {
    const nextSearchParams = new URLSearchParams(searchParams);

    Object.entries(nextFilters).forEach(([key, value]) => {
      if (value) {
        nextSearchParams.set(key, value);
      } else {
        nextSearchParams.delete(key);
      }
    });

    setSearchParams(nextSearchParams);
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <ListingSearchBar filters={filters} onChange={handleFilterChange} />
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <ListingSkeleton key={index} />
          ))}
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="space-y-6">
        <ListingSearchBar filters={filters} onChange={handleFilterChange} />
        <div className="rounded-[30px] border border-rose-400/20 bg-rose-400/10 p-8 text-rose-200">
          {error.message}
        </div>
      </div>
    );
  }

  if (!listings.length) {
    return (
      <div className="space-y-6">
        <ListingSearchBar filters={filters} onChange={handleFilterChange} />
        <div className="rounded-[30px] border border-dashed border-white/15 bg-slate-950/40 p-10 text-center text-slate-300">
          {t("noListings")}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <ListingSearchBar filters={filters} onChange={handleFilterChange} />
      <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
        {listings.map((listing) => (
          <ListingCard key={listing._id} listing={listing} />
        ))}
      </div>
    </div>
  );
}

export default ListingGallery;
