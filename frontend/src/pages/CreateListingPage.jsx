import { useState } from "react";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router-dom";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import LanguageSwitcher from "../components/LanguageSwitcher";
import { api } from "../lib/api";

const createListing = async (payload) => {
  const { data } = await api.post("/listings", payload, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
  return data.listing;
};

function CreateListingPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { t } = useTranslation();
  const [serverError, setServerError] = useState("");
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: {
      title: "",
      description: "",
      location: "",
      pricePerNight: "",
      image: null,
    },
  });

  const mutation = useMutation({
    mutationFn: createListing,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["listings"] });
      reset();
      navigate("/dashboard");
    },
    onError: (error) => {
      setServerError(error.response?.data?.message || "Failed to create listing.");
    },
  });

  const onSubmit = async (values) => {
    setServerError("");
    const formData = new FormData();
    formData.append("title", values.title);
    formData.append("description", values.description);
    formData.append("location", values.location);
    formData.append("pricePerNight", Number(values.pricePerNight));

    if (values.image?.[0]) {
      formData.append("image", values.image[0]);
    }

    await mutation.mutateAsync(formData);
  };

  return (
    <main className="flex min-h-screen items-center justify-center px-6 py-12">
      <div className="w-full max-w-3xl rounded-3xl border border-white/10 bg-slate-950/70 p-8 shadow-2xl shadow-cyan-950/30">
        <div className="mb-6 flex justify-end">
          <LanguageSwitcher />
        </div>
        <p className="text-sm uppercase tracking-[0.35em] text-cyan-300">{t("hostPortal")}</p>
        <h1 className="mt-4 text-4xl font-bold text-white">{t("createListingTitle")}</h1>
        <p className="mt-3 max-w-2xl text-slate-300">
          {t("createListingDescription")}
        </p>

        <form className="mt-8 grid gap-5" onSubmit={handleSubmit(onSubmit)}>
          <label className="block">
            <span className="mb-2 block text-sm text-slate-200">{t("title")}</span>
            <input
              className="w-full rounded-xl border border-white/10 bg-slate-900 px-4 py-3 text-white outline-none transition focus:border-cyan-400"
              {...register("title", { required: "Title is required." })}
            />
            {errors.title ? <p className="mt-2 text-sm text-rose-300">{errors.title.message}</p> : null}
          </label>

          <label className="block">
            <span className="mb-2 block text-sm text-slate-200">{t("description")}</span>
            <textarea
              className="min-h-32 w-full rounded-xl border border-white/10 bg-slate-900 px-4 py-3 text-white outline-none transition focus:border-cyan-400"
              {...register("description", { required: "Description is required." })}
            />
            {errors.description ? (
              <p className="mt-2 text-sm text-rose-300">{errors.description.message}</p>
            ) : null}
          </label>

          <div className="grid gap-5 md:grid-cols-2">
            <label className="block">
              <span className="mb-2 block text-sm text-slate-200">{t("location")}</span>
              <input
                className="w-full rounded-xl border border-white/10 bg-slate-900 px-4 py-3 text-white outline-none transition focus:border-cyan-400"
                {...register("location", { required: "Location is required." })}
              />
              {errors.location ? (
                <p className="mt-2 text-sm text-rose-300">{errors.location.message}</p>
              ) : null}
            </label>

            <label className="block">
              <span className="mb-2 block text-sm text-slate-200">{t("pricePerNight")}</span>
              <input
                className="w-full rounded-xl border border-white/10 bg-slate-900 px-4 py-3 text-white outline-none transition focus:border-cyan-400"
                min="0"
                step="0.01"
                type="number"
                {...register("pricePerNight", {
                  required: "Price is required.",
                  min: {
                    value: 0,
                    message: "Price must be zero or greater.",
                  },
                })}
              />
              {errors.pricePerNight ? (
                <p className="mt-2 text-sm text-rose-300">{errors.pricePerNight.message}</p>
              ) : null}
            </label>
          </div>

          <label className="block">
            <span className="mb-2 block text-sm text-slate-200">{t("listingImage")}</span>
            <input
              accept="image/*"
              className="w-full rounded-xl border border-white/10 bg-slate-900 px-4 py-3 text-white outline-none transition file:mr-4 file:rounded-lg file:border-0 file:bg-cyan-500 file:px-3 file:py-2 file:font-semibold file:text-slate-950"
              type="file"
              {...register("image", { required: "Listing image is required." })}
            />
            {errors.image ? (
              <p className="mt-2 text-sm text-rose-300">{errors.image.message}</p>
            ) : null}
          </label>

          {serverError ? <p className="text-sm text-rose-300">{serverError}</p> : null}

          <button
            className="rounded-xl bg-cyan-500 px-5 py-3 font-semibold text-slate-950 transition hover:bg-cyan-400 disabled:cursor-not-allowed disabled:opacity-70"
            disabled={isSubmitting || mutation.isPending}
            type="submit"
          >
            {isSubmitting || mutation.isPending ? t("publishing") : t("publishListing")}
          </button>
        </form>
      </div>
    </main>
  );
}

export default CreateListingPage;
