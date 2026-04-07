import { useMemo, useState } from "react";
import { DayPicker } from "react-day-picker";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { api } from "../lib/api";
import { useAuth } from "../hooks/useAuth";
import BookingSummary from "./BookingSummary";
import { calculateNights, formatCurrency } from "../utils/booking";
import "react-day-picker/dist/style.css";

const fetchUnavailableDates = async (listingId) => {
  const { data } = await api.get(`/bookings/listing/${listingId}/unavailable`);
  return data.bookings;
};

const initializePayment = async ({ listingId, range }) => {
  const { data } = await api.post("/payments/chapa/initialize", {
    listingId,
    checkIn: range.from,
    checkOut: range.to,
  });

  return data;
};

function BookingWidget({ listing }) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const [range, setRange] = useState();
  const [serverMessage, setServerMessage] = useState("");

  const { data: unavailableRanges = [], isLoading } = useQuery({
    queryKey: ["bookings", "unavailable", listing._id],
    queryFn: () => fetchUnavailableDates(listing._id),
  });

  const disabledDays = useMemo(
    () => [
      { before: new Date() },
      ...unavailableRanges.map((booking) => ({
        from: new Date(booking.checkIn),
        to: new Date(new Date(booking.checkOut).getTime() - 24 * 60 * 60 * 1000),
      })),
    ],
    [unavailableRanges]
  );

  const nights = calculateNights(range?.from, range?.to);

  const bookingMutation = useMutation({
    mutationFn: initializePayment,
    onSuccess: async (data) => {
      await queryClient.invalidateQueries({
        queryKey: ["bookings", "unavailable", listing._id],
      });
      window.location.assign(data.checkoutUrl);
    },
    onError: (error) => {
      setServerMessage(error.response?.data?.message || "Failed to initialize payment.");
    },
  });

  const handleBookNow = async () => {
    if (!user) {
      navigate("/login");
      return;
    }

    if (!range?.from || !range?.to) {
      setServerMessage("Select check-in and check-out dates first.");
      return;
    }

    setServerMessage("");
    await bookingMutation.mutateAsync({ listingId: listing._id, range });
  };

  return (
    <aside className="space-y-6 rounded-3xl border border-white/10 bg-slate-950/70 p-6 shadow-2xl shadow-cyan-950/20">
      <div className="flex items-end justify-between gap-4">
        <div>
          <p className="text-sm uppercase tracking-[0.35em] text-cyan-300">Reserve</p>
          <h2 className="mt-3 text-3xl font-bold text-white">
            {formatCurrency(listing.pricePerNight)}
            <span className="ml-2 text-base font-medium text-slate-400">per night</span>
          </h2>
        </div>
      </div>

      <div className="rounded-3xl border border-white/10 bg-slate-900/70 p-4 text-slate-200">
        {isLoading ? (
          <p>Loading calendar...</p>
        ) : (
          <DayPicker
            disabled={disabledDays}
            mode="range"
            numberOfMonths={1}
            selected={range}
            onSelect={setRange}
          />
        )}
      </div>

      <BookingSummary nights={nights} pricePerNight={listing.pricePerNight} />

      {serverMessage ? (
        <p
          className={`text-sm ${
            bookingMutation.isError ? "text-rose-300" : "text-emerald-300"
          }`}
        >
          {serverMessage}
        </p>
      ) : null}

      <button
        className="w-full rounded-xl bg-cyan-500 px-5 py-3 font-semibold text-slate-950 transition hover:bg-cyan-400 disabled:cursor-not-allowed disabled:opacity-70"
        disabled={bookingMutation.isPending}
        onClick={handleBookNow}
        type="button"
      >
        {bookingMutation.isPending ? "Redirecting..." : "Continue to Chapa"}
      </button>
    </aside>
  );
}

export default BookingWidget;
