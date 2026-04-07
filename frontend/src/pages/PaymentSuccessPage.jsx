import { useQuery } from "@tanstack/react-query";
import { Link, useSearchParams } from "react-router-dom";
import { api } from "../lib/api";
import { formatCurrency } from "../utils/booking";

const verifyPayment = async (txRef) => {
  const { data } = await api.get(`/payments/chapa/verify/${txRef}`);
  return data;
};

function PaymentSuccessPage() {
  const [searchParams] = useSearchParams();
  const txRef = searchParams.get("tx_ref");

  const {
    data,
    isLoading,
    isError,
    error,
  } = useQuery({
    queryKey: ["payments", "verify", txRef],
    queryFn: () => verifyPayment(txRef),
    enabled: Boolean(txRef),
  });

  if (!txRef) {
    return (
      <main className="px-6 py-12 text-slate-300">
        Missing transaction reference. Return to the listings page and try again.
      </main>
    );
  }

  if (isLoading) {
    return <main className="px-6 py-12 text-slate-300">Verifying payment with the server...</main>;
  }

  if (isError) {
    return (
      <main className="px-6 py-12 text-rose-300">
        {error.response?.data?.message || error.message}
      </main>
    );
  }

  const booking = data.booking;

  return (
    <main className="px-6 py-12">
      <div className="mx-auto max-w-3xl rounded-3xl border border-white/10 bg-slate-950/70 p-8 shadow-2xl shadow-cyan-950/20">
        <p className="text-sm uppercase tracking-[0.35em] text-cyan-300">Payment Verified</p>
        <h1 className="mt-4 text-4xl font-bold text-white">Your booking is confirmed</h1>
        <p className="mt-3 text-slate-300">
          Chapa payment verification completed successfully for{" "}
          <span className="font-semibold text-white">{booking.listing.title}</span>.
        </p>

        <div className="mt-8 space-y-4 rounded-2xl border border-white/10 bg-slate-900/60 p-6 text-sm text-slate-300">
          <div className="flex items-center justify-between gap-4">
            <span>Location</span>
            <span className="font-medium text-white">{booking.listing.location}</span>
          </div>
          <div className="flex items-center justify-between gap-4">
            <span>Nights</span>
            <span className="font-medium text-white">{booking.nights}</span>
          </div>
          <div className="flex items-center justify-between gap-4">
            <span>Total Paid</span>
            <span className="font-medium text-white">
              {formatCurrency(booking.totalPrice, booking.currency)}
            </span>
          </div>
          <div className="flex items-center justify-between gap-4">
            <span>Transaction Ref</span>
            <span className="font-medium text-white">{booking.txRef}</span>
          </div>
          <div className="flex items-center justify-between gap-4">
            <span>Payment Status</span>
            <span className="font-medium capitalize text-emerald-300">{booking.paymentStatus}</span>
          </div>
        </div>

        <div className="mt-8 flex flex-wrap gap-4">
          <Link
            className="rounded-xl bg-cyan-500 px-5 py-3 font-semibold text-slate-950 transition hover:bg-cyan-400"
            to={`/listings/${booking.listing._id}`}
          >
            View Listing
          </Link>
          <Link
            className="rounded-xl border border-white/15 px-5 py-3 font-semibold text-white transition hover:border-cyan-300 hover:text-cyan-200"
            to="/dashboard"
          >
            Go to Dashboard
          </Link>
        </div>
      </div>
    </main>
  );
}

export default PaymentSuccessPage;
