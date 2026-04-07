import { useQuery } from "@tanstack/react-query";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import LanguageSwitcher from "../components/LanguageSwitcher";
import { useAuth } from "../hooks/useAuth";
import { api } from "../lib/api";
import { formatCurrency } from "../utils/booking";

const fetchMyBookings = async () => {
  const { data } = await api.get("/dashboard/my-bookings");
  return data.bookings;
};

const fetchHostProperties = async () => {
  const { data } = await api.get("/dashboard/host/properties");
  return data;
};

const fetchUserOversight = async () => {
  const { data } = await api.get("/dashboard/admin/users");
  return data;
};

function MetricCard({ label, value, accent = "text-cyan-300" }) {
  return (
    <div className="rounded-3xl border border-white/10 bg-slate-950/60 p-5">
      <p className="text-xs uppercase tracking-[0.3em] text-slate-400">{label}</p>
      <p className={`mt-4 text-3xl font-bold ${accent}`}>{value}</p>
    </div>
  );
}

function UserBookingsView() {
  const { t } = useTranslation();
  const {
    data: bookings = [],
    isLoading,
    isError,
    error,
  } = useQuery({
    queryKey: ["dashboard", "user", "bookings"],
    queryFn: fetchMyBookings,
  });

  if (isLoading) {
    return <p className="text-slate-300">Loading your bookings...</p>;
  }

  if (isError) {
    return <p className="text-rose-300">{error.response?.data?.message || error.message}</p>;
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <MetricCard label={t("myBookings")} value={bookings.length} />
        <MetricCard
          accent="text-emerald-300"
          label="Total Spend"
          value={formatCurrency(bookings.reduce((sum, booking) => sum + booking.totalPrice, 0))}
        />
      </div>

      <div className="grid gap-5 xl:grid-cols-2">
        {bookings.length ? (
          bookings.map((booking) => (
            <article
              key={booking._id}
              className="overflow-hidden rounded-3xl border border-white/10 bg-slate-950/60"
            >
              <img
                alt={booking.listing?.title}
                className="h-48 w-full object-cover"
                decoding="async"
                loading="lazy"
                src={booking.listing?.imageUrl}
              />
              <div className="space-y-3 p-5 text-sm text-slate-300">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h3 className="text-xl font-semibold text-white">{booking.listing?.title}</h3>
                    <p className="mt-1 text-cyan-300">{booking.listing?.location}</p>
                  </div>
                  <span className="rounded-full bg-emerald-400/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-emerald-300">
                    {booking.status}
                  </span>
                </div>
                <p>
                  {new Date(booking.checkIn).toLocaleDateString()} to {" "}
                  {new Date(booking.checkOut).toLocaleDateString()}
                </p>
                <p>{booking.nights} night stay</p>
                <p>
                  Total paid:{" "}
                  <span className="font-semibold text-white">
                    {formatCurrency(booking.totalPrice, booking.currency)}
                  </span>
                </p>
                <p>{t("hostedBy")} {booking.listing?.host?.name || "Unknown host"}</p>
              </div>
            </article>
          ))
        ) : (
          <div className="rounded-3xl border border-dashed border-white/15 bg-slate-950/40 p-10 text-center text-slate-300 xl:col-span-2">
            No confirmed bookings yet. Your upcoming stays will appear here.
          </div>
        )}
      </div>
    </div>
  );
}

function HostPropertyManagementView() {
  const { t } = useTranslation();
  const {
    data,
    isLoading,
    isError,
    error,
  } = useQuery({
    queryKey: ["dashboard", "host", "properties"],
    queryFn: fetchHostProperties,
  });

  if (isLoading) {
    return <p className="text-slate-300">Loading property management data...</p>;
  }

  if (isError) {
    return <p className="text-rose-300">{error.response?.data?.message || error.message}</p>;
  }

  const { properties, recentBookings } = data;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-4">
        <Link
          className="rounded-2xl bg-cyan-500 px-5 py-3 font-semibold text-slate-950 transition hover:bg-cyan-400"
          to="/dashboard/create-listing"
        >
          {t("createListing")}
        </Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <MetricCard label={t("propertyManagement")} value={properties.length} />
        <MetricCard
          accent="text-emerald-300"
          label="Total Revenue"
          value={formatCurrency(properties.reduce((sum, property) => sum + property.totalRevenue, 0))}
        />
        <MetricCard
          accent="text-amber-300"
          label="Reservations"
          value={properties.reduce((sum, property) => sum + property.bookingCount, 0)}
        />
      </div>

      <div className="overflow-hidden rounded-3xl border border-white/10 bg-slate-950/60">
        <div className="border-b border-white/10 px-5 py-4">
          <h3 className="text-xl font-semibold text-white">{t("propertyManagement")}</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-sm text-slate-300">
            <thead className="bg-slate-900/80 text-xs uppercase tracking-[0.2em] text-slate-400">
              <tr>
                <th className="px-5 py-4">{t("title")}</th>
                <th className="px-5 py-4">{t("location")}</th>
                <th className="px-5 py-4">{t("pricePerNight")}</th>
                <th className="px-5 py-4">Bookings</th>
                <th className="px-5 py-4">Revenue</th>
              </tr>
            </thead>
            <tbody>
              {properties.length ? (
                properties.map((property) => (
                  <tr key={property._id} className="border-t border-white/5">
                    <td className="px-5 py-4 font-medium text-white">{property.title}</td>
                    <td className="px-5 py-4">{property.location}</td>
                    <td className="px-5 py-4">{formatCurrency(property.pricePerNight)}</td>
                    <td className="px-5 py-4">{property.bookingCount}</td>
                    <td className="px-5 py-4">{formatCurrency(property.totalRevenue)}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td className="px-5 py-8 text-slate-400" colSpan="5">
                    No properties yet. Create your first listing to get started.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="rounded-3xl border border-white/10 bg-slate-950/60 p-5">
        <h3 className="text-xl font-semibold text-white">Recent Guest Activity</h3>
        <div className="mt-4 space-y-4">
          {recentBookings.length ? (
            recentBookings.map((booking) => (
              <div
                key={booking._id}
                className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/5 bg-slate-900/50 px-4 py-4 text-sm text-slate-300"
              >
                <div>
                  <p className="font-semibold text-white">{booking.guest?.name}</p>
                  <p>
                    {new Date(booking.checkIn).toLocaleDateString()} to {" "}
                    {new Date(booking.checkOut).toLocaleDateString()}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-white">{formatCurrency(booking.totalPrice, booking.currency)}</p>
                  <p className="capitalize text-cyan-300">{booking.status}</p>
                </div>
              </div>
            ))
          ) : (
            <p className="text-slate-400">No guest bookings yet.</p>
          )}
        </div>
      </div>
    </div>
  );
}

function AdminUserOversightView() {
  const { t } = useTranslation();
  const {
    data,
    isLoading,
    isError,
    error,
  } = useQuery({
    queryKey: ["dashboard", "admin", "oversight"],
    queryFn: fetchUserOversight,
  });

  if (isLoading) {
    return <p className="text-slate-300">Loading user oversight...</p>;
  }

  if (isError) {
    return <p className="text-rose-300">{error.response?.data?.message || error.message}</p>;
  }

  const { metrics, users, recentListings, recentBookings } = data;

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <MetricCard label={t("userOversight")} value={metrics.users} />
        <MetricCard accent="text-amber-300" label={t("host")} value={metrics.hosts} />
        <MetricCard accent="text-rose-300" label={t("admin")} value={metrics.admins} />
        <MetricCard label={t("listingGallery")} value={metrics.listings} />
        <MetricCard accent="text-emerald-300" label="Confirmed Bookings" value={metrics.confirmedBookings} />
        <MetricCard accent="text-emerald-300" label="Revenue" value={formatCurrency(metrics.revenue)} />
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
        <div className="overflow-hidden rounded-3xl border border-white/10 bg-slate-950/60">
          <div className="border-b border-white/10 px-5 py-4">
            <h3 className="text-xl font-semibold text-white">{t("userOversight")}</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full text-left text-sm text-slate-300">
              <thead className="bg-slate-900/80 text-xs uppercase tracking-[0.2em] text-slate-400">
                <tr>
                  <th className="px-5 py-4">{t("name")}</th>
                  <th className="px-5 py-4">{t("email")}</th>
                  <th className="px-5 py-4">{t("role")}</th>
                  <th className="px-5 py-4">Joined</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => (
                  <tr key={user._id} className="border-t border-white/5">
                    <td className="px-5 py-4 font-medium text-white">{user.name}</td>
                    <td className="px-5 py-4">{user.email}</td>
                    <td className="px-5 py-4 capitalize">{user.role}</td>
                    <td className="px-5 py-4">{new Date(user.createdAt).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="space-y-6">
          <div className="rounded-3xl border border-white/10 bg-slate-950/60 p-5">
            <h3 className="text-xl font-semibold text-white">Recent Listings</h3>
            <div className="mt-4 space-y-4">
              {recentListings.map((listing) => (
                <div key={listing._id} className="rounded-2xl border border-white/5 bg-slate-900/50 px-4 py-4 text-sm text-slate-300">
                  <p className="font-semibold text-white">{listing.title}</p>
                  <p className="mt-1">{listing.location}</p>
                  <p className="mt-2 text-cyan-300">{t("hostedBy")} {listing.host?.name || "Unknown host"}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-3xl border border-white/10 bg-slate-950/60 p-5">
            <h3 className="text-xl font-semibold text-white">Recent Bookings</h3>
            <div className="mt-4 space-y-4">
              {recentBookings.map((booking) => (
                <div key={booking._id} className="rounded-2xl border border-white/5 bg-slate-900/50 px-4 py-4 text-sm text-slate-300">
                  <p className="font-semibold text-white">{booking.listing?.title || "Unknown listing"}</p>
                  <p className="mt-1">Guest: {booking.guest?.name || "Unknown guest"}</p>
                  <p className="mt-1">
                    {formatCurrency(booking.totalPrice, booking.currency)} • {" "}
                    <span className="capitalize">{booking.status}</span>
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function DashboardLayout({ title, subtitle, children }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { logout, user } = useAuth();
  const { t } = useTranslation();

  const navItems = [
    {
      label: t("dashboardOverview"),
      to: "/dashboard",
      visible: true,
    },
    {
      label: t("createListing"),
      to: "/dashboard/create-listing",
      visible: user?.role === "host",
    },
    {
      label: t("home"),
      to: "/",
      visible: true,
    },
  ].filter((item) => item.visible);

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  return (
    <main className="min-h-screen bg-slate-950 px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto grid max-w-7xl gap-6 lg:grid-cols-[280px_minmax(0,1fr)]">
        <aside className="rounded-3xl border border-white/10 bg-slate-900/80 p-6 shadow-2xl shadow-cyan-950/20">
          <div className="mb-6 flex justify-end">
            <LanguageSwitcher />
          </div>
          <p className="text-sm uppercase tracking-[0.35em] text-cyan-300">{t("controlCenter")}</p>
          <h1 className="mt-4 text-3xl font-bold text-white">{user?.name}</h1>
          <p className="mt-2 text-sm text-slate-300">
            {t("signedInAs")} <span className="font-semibold capitalize text-white">{user?.role}</span>
          </p>

          <nav className="mt-8 space-y-3">
            {navItems.map((item) => {
              const isActive = location.pathname === item.to;

              return (
                <Link
                  key={item.to}
                  className={`block rounded-2xl px-4 py-3 text-sm font-semibold transition ${
                    isActive
                      ? "bg-cyan-500 text-slate-950"
                      : "border border-white/10 text-slate-200 hover:border-cyan-300 hover:text-cyan-200"
                  }`}
                  to={item.to}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <button
            className="mt-8 w-full rounded-2xl border border-white/10 px-4 py-3 text-sm font-semibold text-white transition hover:border-rose-300 hover:text-rose-200"
            onClick={handleLogout}
            type="button"
          >
            {t("logout")}
          </button>
        </aside>

        <section className="rounded-3xl border border-white/10 bg-slate-900/60 p-6 shadow-2xl shadow-cyan-950/10 sm:p-8">
          <div className="mb-8">
            <p className="text-sm uppercase tracking-[0.35em] text-cyan-300">{t("dashboard")}</p>
            <h2 className="mt-4 text-4xl font-bold text-white">{title}</h2>
            <p className="mt-3 max-w-3xl text-slate-300">{subtitle}</p>
          </div>

          {children}
        </section>
      </div>
    </main>
  );
}

function DashboardPage() {
  const { user } = useAuth();
  const { t } = useTranslation();

  const dashboardConfig = {
    user: {
      title: t("myBookings"),
      subtitle: "Track your confirmed stays, dates, and spending in one place.",
      view: <UserBookingsView />,
    },
    host: {
      title: t("propertyManagement"),
      subtitle: "Monitor listing performance, reservation activity, and portfolio revenue.",
      view: <HostPropertyManagementView />,
    },
    admin: {
      title: t("userOversight"),
      subtitle: "Review platform members, listing activity, and booking health across the marketplace.",
      view: <AdminUserOversightView />,
    },
  };

  const currentDashboard = dashboardConfig[user?.role] || dashboardConfig.user;

  return (
    <DashboardLayout
      subtitle={currentDashboard.subtitle}
      title={currentDashboard.title}
    >
      {currentDashboard.view}
    </DashboardLayout>
  );
}

export default DashboardPage;
