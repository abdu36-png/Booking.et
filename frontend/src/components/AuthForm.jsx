import { useState } from "react";
import { useTranslation } from "react-i18next";

const INITIAL_STATE = {
  name: "",
  email: "",
  password: "",
  role: "user",
};

function AuthForm({ mode, onSubmit, isAuthenticated }) {
  const [formData, setFormData] = useState(INITIAL_STATE);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { t } = useTranslation();

  const isRegister = mode === "register";

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((current) => ({ ...current, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setIsSubmitting(true);

    try {
      const payload = isRegister
        ? formData
        : { email: formData.email, password: formData.password };

      await onSubmit(payload);
      setFormData(INITIAL_STATE);
    } catch (submitError) {
      setError(submitError.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="w-full max-w-md rounded-3xl border border-white/10 bg-slate-950/70 p-8 shadow-2xl shadow-cyan-950/30">
      <h1 className="text-3xl font-bold text-white">
        {isRegister ? t("registerTitle") : t("loginTitle")}
      </h1>
      <p className="mt-2 text-sm text-slate-300">
        {isAuthenticated ? t("alreadySignedIn") : t("authSubtitle")}
      </p>

      <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
        {isRegister ? (
          <label className="block">
            <span className="mb-2 block text-sm text-slate-200">{t("name")}</span>
            <input
              className="w-full rounded-xl border border-white/10 bg-slate-900 px-4 py-3 text-white outline-none transition focus:border-cyan-400"
              name="name"
              onChange={handleChange}
              required
              value={formData.name}
            />
          </label>
        ) : null}

        <label className="block">
          <span className="mb-2 block text-sm text-slate-200">{t("email")}</span>
          <input
            className="w-full rounded-xl border border-white/10 bg-slate-900 px-4 py-3 text-white outline-none transition focus:border-cyan-400"
            name="email"
            onChange={handleChange}
            required
            type="email"
            value={formData.email}
          />
        </label>

        <label className="block">
          <span className="mb-2 block text-sm text-slate-200">{t("password")}</span>
          <input
            className="w-full rounded-xl border border-white/10 bg-slate-900 px-4 py-3 text-white outline-none transition focus:border-cyan-400"
            minLength="6"
            name="password"
            onChange={handleChange}
            required
            type="password"
            value={formData.password}
          />
        </label>

        {isRegister ? (
          <label className="block">
            <span className="mb-2 block text-sm text-slate-200">{t("role")}</span>
            <select
              className="w-full rounded-xl border border-white/10 bg-slate-900 px-4 py-3 text-white outline-none transition focus:border-cyan-400"
              name="role"
              onChange={handleChange}
              value={formData.role}
            >
              <option value="user">{t("user")}</option>
              <option value="host">{t("host")}</option>
              <option value="admin">{t("admin")}</option>
            </select>
          </label>
        ) : null}

        {error ? <p className="text-sm text-rose-300">{error}</p> : null}

        <button
          className="w-full rounded-xl bg-cyan-500 px-4 py-3 font-semibold text-slate-950 transition hover:bg-cyan-400 disabled:cursor-not-allowed disabled:opacity-70"
          disabled={isSubmitting}
          type="submit"
        >
          {isSubmitting ? t("submitting") : isRegister ? t("register") : t("login")}
        </button>
      </form>
    </div>
  );
}

export default AuthForm;
