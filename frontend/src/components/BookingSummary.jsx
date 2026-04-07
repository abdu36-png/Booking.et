import { formatCurrency } from "../utils/booking";

function BookingSummary({ nights, pricePerNight }) {
  const subtotal = nights * pricePerNight;
  const total = subtotal;

  return (
    <div className="rounded-3xl border border-white/10 bg-slate-950/70 p-6 shadow-2xl shadow-cyan-950/20">
      <p className="text-sm uppercase tracking-[0.35em] text-cyan-300">Summary</p>
      <h3 className="mt-4 text-2xl font-bold text-white">Price Breakdown</h3>
      <div className="mt-6 space-y-3 text-sm text-slate-300">
        <div className="flex items-center justify-between gap-4">
          <span>
            {formatCurrency(pricePerNight)} x {nights || 0} night{nights === 1 ? "" : "s"}
          </span>
          <span>{formatCurrency(subtotal)}</span>
        </div>
        <div className="flex items-center justify-between gap-4 border-t border-white/10 pt-4 text-base font-semibold text-white">
          <span>Total</span>
          <span>{formatCurrency(total)}</span>
        </div>
      </div>
      <p className="mt-4 text-xs leading-5 text-slate-400">
        Final booking total is calculated on the server using the listing price and selected dates.
      </p>
    </div>
  );
}

export default BookingSummary;
