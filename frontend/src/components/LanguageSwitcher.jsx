import { useTranslation } from "react-i18next";

function LanguageSwitcher() {
  const { i18n, t } = useTranslation();

  return (
    <div className="flex items-center gap-2 rounded-full border border-white/10 bg-slate-950/60 p-1 text-xs text-slate-300">
      <span className="px-2 uppercase tracking-[0.2em] text-slate-400">{t("language")}</span>
      <button
        className={`rounded-full px-3 py-1 font-semibold transition ${
          i18n.language === "en" ? "bg-cyan-500 text-slate-950" : "text-white hover:text-cyan-200"
        }`}
        onClick={() => i18n.changeLanguage("en")}
        type="button"
      >
        EN
      </button>
      <button
        className={`rounded-full px-3 py-1 font-semibold transition ${
          i18n.language === "am" ? "bg-cyan-500 text-slate-950" : "text-white hover:text-cyan-200"
        }`}
        onClick={() => i18n.changeLanguage("am")}
        type="button"
      >
        ??
      </button>
    </div>
  );
}

export default LanguageSwitcher;
