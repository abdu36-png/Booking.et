import { lazy, Suspense } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import LanguageSwitcher from "../components/LanguageSwitcher";
import { useAuth } from "../hooks/useAuth";

const ListingGallery = lazy(() => import("../components/ListingGallery"));

const benefitItems = [
  {
    title: "Fast, flexible booking",
    description: "Search, compare, and reserve premium stays in just a few taps with a streamlined path to checkout.",
  },
  {
    title: "Trusted hosts and curated stays",
    description: "Every featured property is presented with clear pricing, polished visuals, and trustworthy booking details.",
  },
  {
    title: "Built for every screen",
    description: "The experience is optimized for mobile-first browsing so users can book confidently on slower connections too.",
  },
];

const popularCategories = ["City Escapes", "Lake Retreats", "Business Stays", "Family Villas"];
const featuredDestinations = ["Addis Ababa", "Lalibela", "Bahir Dar", "Hawassa"];
const testimonials = [
  {
    quote: "The booking flow felt effortless, and the search made it easy to find the right stay in minutes.",
    name: "Selam T.",
    detail: "Weekend traveler",
  },
  {
    quote: "The experience feels premium without being confusing. I could compare options quickly and book with confidence.",
    name: "Daniel K.",
    detail: "Business guest",
  },
  {
    quote: "From discovery to checkout, everything felt smooth on mobile. That made a huge difference while traveling.",
    name: "Mimi A.",
    detail: "Frequent explorer",
  },
];

function HomePage() {
  const { user } = useAuth();
  const { t } = useTranslation();

  return (
    <main className="relative min-h-screen overflow-hidden px-4 py-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        {/* Sticky top navigation keeps primary actions visible without changing app routing. */}
        <header className="sticky top-4 z-30 mb-8 rounded-full border border-white/10 bg-slate-950/75 px-4 py-3 shadow-[0_24px_80px_rgba(2,6,23,0.38)] backdrop-blur sm:px-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.35em] text-cyan-300">{t("homeTag")}</p>
              <p className="mt-1 text-sm text-slate-300">{t("appName")}</p>
            </div>

            <nav className="hidden items-center gap-6 text-sm text-slate-300 md:flex">
              <a className="transition hover:text-white" href="#discover">Discover</a>
              <a className="transition hover:text-white" href="#benefits">Why us</a>
              <a className="transition hover:text-white" href="#reviews">Reviews</a>
            </nav>

            <div className="flex items-center gap-3">
              <LanguageSwitcher />
              <Link
                className="rounded-full bg-white/8 px-4 py-2 text-sm font-semibold text-white transition hover:bg-white/12"
                to={user ? "/dashboard" : "/login"}
              >
                {user ? t("openDashboard") : t("login")}
              </Link>
            </div>
          </div>
        </header>

        {/* Hero section keeps the existing conversion goals while adding stronger emotional and visual impact. */}
        <section className="relative overflow-hidden rounded-[36px] border border-white/10 bg-slate-950/70 px-6 py-10 shadow-[0_30px_100px_rgba(2,6,23,0.45)] backdrop-blur sm:px-8 sm:py-12 lg:px-12 lg:py-16">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(34,211,238,0.22),transparent_30%),radial-gradient(circle_at_bottom_left,rgba(249,115,22,0.18),transparent_28%),linear-gradient(135deg,rgba(15,23,42,0.94),rgba(2,6,23,0.72))]" />
          <div className="absolute right-0 top-0 h-full w-full bg-[url('https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=1600&q=80')] bg-cover bg-center opacity-[0.16]" />

          <div className="relative grid gap-10 lg:grid-cols-[1.2fr_0.8fr] lg:items-center">
            <div className="max-w-3xl space-y-7">
              <div className="inline-flex items-center rounded-full border border-cyan-300/20 bg-cyan-400/10 px-4 py-2 text-xs font-semibold uppercase tracking-[0.32em] text-cyan-200">
                Premium stays. Clear pricing. Fast booking.
              </div>

              <div className="space-y-5">
                <h1 className="max-w-3xl text-4xl font-semibold leading-tight text-white sm:text-5xl lg:text-6xl">
                  Book inspiring stays with a homepage designed to convert.
                </h1>
                <p className="max-w-2xl text-base leading-8 text-slate-200 sm:text-lg">
                  Discover high-quality listings, compare trusted options, and move from browsing to booking with less friction and more confidence.
                </p>
              </div>

              <div className="flex flex-wrap gap-4">
                <a
                  className="rounded-full bg-cyan-500 px-6 py-3.5 text-sm font-semibold text-slate-950 transition hover:bg-cyan-400"
                  href="#discover"
                >
                  Book Now
                </a>
                <Link
                  className="rounded-full border border-white/15 px-6 py-3.5 text-sm font-semibold text-white transition hover:border-cyan-300 hover:text-cyan-200"
                  to={user ? "/dashboard" : "/register"}
                >
                  {user ? t("openDashboard") : t("createAccount")}
                </Link>
              </div>

              <div className="grid gap-4 pt-2 sm:grid-cols-3">
                <div className="rounded-3xl border border-white/10 bg-white/5 p-4 backdrop-blur">
                  <p className="text-3xl font-bold text-white">24/7</p>
                  <p className="mt-2 text-sm text-slate-300">Booking access across mobile and desktop</p>
                </div>
                <div className="rounded-3xl border border-white/10 bg-white/5 p-4 backdrop-blur">
                  <p className="text-3xl font-bold text-white">4.9/5</p>
                  <p className="mt-2 text-sm text-slate-300">Average guest satisfaction across featured stays</p>
                </div>
                <div className="rounded-3xl border border-white/10 bg-white/5 p-4 backdrop-blur">
                  <p className="text-3xl font-bold text-white">Fast</p>
                  <p className="mt-2 text-sm text-slate-300">Search, compare, and reserve in a few simple steps</p>
                </div>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
              <div className="rounded-[28px] border border-white/10 bg-slate-950/70 p-5 shadow-[0_24px_80px_rgba(2,6,23,0.38)] backdrop-blur">
                <p className="text-xs font-semibold uppercase tracking-[0.26em] text-cyan-300">Popular destinations</p>
                <div className="mt-4 grid grid-cols-2 gap-3">
                  {featuredDestinations.map((destination) => (
                    <Link
                      key={destination}
                      className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm font-medium text-white transition hover:border-cyan-300 hover:bg-cyan-400/10"
                      to={`/?location=${encodeURIComponent(destination)}#discover`}
                    >
                      {destination}
                    </Link>
                  ))}
                </div>
              </div>

              <div className="rounded-[28px] border border-white/10 bg-white/5 p-5 backdrop-blur">
                <p className="text-xs font-semibold uppercase tracking-[0.26em] text-cyan-300">Best for every trip</p>
                <div className="mt-4 flex flex-wrap gap-3">
                  {popularCategories.map((category) => (
                    <span
                      key={category}
                      className="rounded-full border border-white/10 bg-slate-950/60 px-4 py-2 text-sm text-slate-200"
                    >
                      {category}
                    </span>
                  ))}
                </div>
                <p className="mt-4 text-sm leading-7 text-slate-300">
                  From fast city breaks to longer family stays, the homepage now guides users toward the right option with stronger hierarchy and cleaner booking cues.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="mt-12 grid gap-6 lg:grid-cols-[1.1fr_0.9fr]" id="benefits">
          <div className="rounded-[32px] border border-white/10 bg-slate-950/65 p-6 shadow-[0_24px_80px_rgba(2,6,23,0.35)] sm:p-8">
            <p className="text-sm font-semibold uppercase tracking-[0.35em] text-cyan-300">Why choose us</p>
            <h2 className="mt-4 text-3xl font-semibold text-white sm:text-4xl">
              Designed to remove friction from discovery to checkout.
            </h2>
            <div className="mt-8 grid gap-4">
              {benefitItems.map((item) => (
                <article
                  key={item.title}
                  className="rounded-3xl border border-white/10 bg-white/5 p-5 transition hover:border-cyan-300/30 hover:bg-white/7"
                >
                  <h3 className="text-lg font-semibold text-white">{item.title}</h3>
                  <p className="mt-2 text-sm leading-7 text-slate-300">{item.description}</p>
                </article>
              ))}
            </div>
          </div>

          <div className="rounded-[32px] border border-white/10 bg-[linear-gradient(180deg,rgba(8,145,178,0.16),rgba(15,23,42,0.72))] p-6 shadow-[0_24px_80px_rgba(2,6,23,0.35)] sm:p-8">
            <p className="text-sm font-semibold uppercase tracking-[0.35em] text-cyan-200">Conversion-focused UX</p>
            <h2 className="mt-4 text-3xl font-semibold text-white sm:text-4xl">
              Strong hierarchy, quicker intent capture, clearer calls to action.
            </h2>
            <p className="mt-5 text-sm leading-8 text-slate-200">
              The refreshed homepage puts the search path front and center, improves scanability, and adds trust-building content so users feel ready to book sooner.
            </p>
            <div className="mt-8 space-y-4">
              <div className="rounded-3xl border border-white/10 bg-slate-950/40 p-5">
                <p className="text-sm font-semibold text-white">Search-first layout</p>
                <p className="mt-2 text-sm text-slate-300">Filters are visually elevated and easier to use on desktop and mobile.</p>
              </div>
              <div className="rounded-3xl border border-white/10 bg-slate-950/40 p-5">
                <p className="text-sm font-semibold text-white">Higher trust signals</p>
                <p className="mt-2 text-sm text-slate-300">Social proof, destination cues, and clearer benefit messaging improve confidence.</p>
              </div>
            </div>
          </div>
        </section>

        <section className="mt-12 rounded-[34px] border border-white/10 bg-slate-950/65 p-6 shadow-[0_24px_80px_rgba(2,6,23,0.35)] sm:p-8" id="reviews">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.35em] text-cyan-300">Guest reviews</p>
              <h2 className="mt-4 text-3xl font-semibold text-white sm:text-4xl">
                Travelers stay because the experience feels reliable and refined.
              </h2>
            </div>
            <p className="max-w-xl text-sm leading-7 text-slate-300">
              Testimonials help anchor the premium visual redesign in real user confidence, supporting higher engagement and more completed bookings.
            </p>
          </div>

          <div className="mt-8 grid gap-5 lg:grid-cols-3">
            {testimonials.map((testimonial) => (
              <article
                key={testimonial.name}
                className="rounded-3xl border border-white/10 bg-white/5 p-6 transition hover:border-cyan-300/30 hover:bg-white/7"
              >
                <p className="text-base leading-8 text-slate-200">“{testimonial.quote}”</p>
                <div className="mt-6 border-t border-white/10 pt-4">
                  <p className="font-semibold text-white">{testimonial.name}</p>
                  <p className="text-sm text-slate-400">{testimonial.detail}</p>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="mt-12 space-y-6" id="discover">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.35em] text-cyan-300">{t("explore")}</p>
              <h2 className="mt-3 text-3xl font-semibold text-white sm:text-4xl">{t("listingGallery")}</h2>
              <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-300">
                Browse featured stays, refine by destination or price, and move straight into the booking flow without losing context.
              </p>
            </div>
            {user?.role === "host" ? (
              <Link
                className="rounded-full border border-white/15 px-6 py-3 font-semibold text-white transition hover:border-cyan-300 hover:text-cyan-200"
                to="/dashboard/create-listing"
              >
                {t("createListing")}
              </Link>
            ) : null}
          </div>

          <Suspense fallback={<p className="text-slate-300">{t("loadingListings")}</p>}>
            <ListingGallery />
          </Suspense>
        </section>
      </div>
    </main>
  );
}

export default HomePage;
