import { useEffect, useState } from "react";
import { getAdminSettings, updateAdminSettings } from "../../api/admin";
import LoadingSpinner from "../../components/common/LoadingSpinner";
import PrimaryButton from "../../components/common/PrimaryButton";
import { useSiteSettings } from "../../context/SiteSettingsContext";

const defaults = {
  restaurantName: "FoodRest",
  phone: "+92 315 4070154",
  whatsapp: "+92 315 4070154",
  email: "foodrest@foodrest.com",
  address: "",
  openingHours: "",
  deliveryFee: 0,
  allowDelivery: true,
  allowPickup: true,
  allowCashPayment: true,
  allowOnlinePayment: true,
  socialLinks: {
    facebook: "https://www.facebook.com/foodrest",
    instagram: "https://www.instagram.com/foodrest",
    tiktok: "https://www.tiktok.com/@foodrest",
    x: "https://x.com/foodrest",
  },
};
const fieldClass =
  "w-full rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm text-gray-900 outline-none focus:border-green-600 focus:ring-2 focus:ring-green-600/20 dark:border-white/10 dark:bg-gray-900 dark:text-white";
const SettingsPage = () => {
  const [form, setForm] = useState(defaults);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [onlineConfigured, setOnlineConfigured] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const { refreshSettings } = useSiteSettings();

  useEffect(() => {
    let active = true;
    getAdminSettings()
      .then((response) => {
        if (!active) return;
        setForm({
          ...defaults,
          ...response.settings,
          socialLinks: {
            ...defaults.socialLinks,
            ...(response.settings?.socialLinks || {}),
          },
        });
        setOnlineConfigured(Boolean(response.onlinePaymentsConfigured));
      })
      .catch((requestError) => {
        if (active)
          setError(
            requestError.response?.data?.message ||
              "Unable to load restaurant settings.",
          );
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const updateField = (name, value) =>
    setForm((current) => ({ ...current, [name]: value }));
  const updateSocial = (name, value) =>
    setForm((current) => ({
      ...current,
      socialLinks: { ...current.socialLinks, [name]: value },
    }));
  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setNotice("");
    setIsSaving(true);
    try {
      const response = await updateAdminSettings({
        ...form,
        deliveryFee: Number(form.deliveryFee),
      });
      setForm({
        ...defaults,
        ...response.settings,
        socialLinks: {
          ...defaults.socialLinks,
          ...(response.settings?.socialLinks || {}),
        },
      });
      await refreshSettings();
      setNotice(response.message || "Settings saved.");
    } catch (requestError) {
      setError(
        requestError.response?.data?.message || "Unable to save settings.",
      );
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading)
    return (
      <div className="flex justify-center py-16">
        <LoadingSpinner size="lg" />
      </div>
    );

  return (
    <section className="mx-auto max-w-4xl">
      <div className="mb-6">
        <p className="text-sm font-semibold text-green-600">
          Storefront configuration
        </p>
        <h1 className="mt-1 text-2xl font-bold text-gray-900 dark:text-white">
          Restaurant settings
        </h1>
        <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
          Manage customer-facing contact information, social profiles and
          ordering options.
        </p>
      </div>
      {notice && (
        <p
          role="status"
          className="mb-4 rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-700 dark:border-green-900 dark:bg-green-950/30 dark:text-green-300"
        >
          {notice}
        </p>
      )}
      {error && (
        <p
          role="alert"
          className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/30 dark:text-red-300"
        >
          {error}
        </p>
      )}
      <form onSubmit={handleSubmit} className="grid gap-6">
        <section className="rounded-xl border border-gray-200 bg-white p-5 dark:border-white/10 dark:bg-gray-900">
          <h2 className="mb-4 font-semibold text-green-600">
            Restaurant details
          </h2>
          <div className="grid gap-4 sm:grid-cols-2">
            {[
              ["restaurantName", "Restaurant name"],
              ["phone", "Phone number"],
              ["whatsapp", "WhatsApp number"],
              ["email", "Email address"],
              ["address", "Restaurant address"],
              ["openingHours", "Opening hours"],
            ].map(([name, label]) => (
              <label
                key={name}
                className="grid gap-2 text-sm font-medium text-gray-700 dark:text-gray-200"
              >
                {label}
                <input
                  value={form[name] || ""}
                  onChange={(e) => updateField(name, e.target.value)}
                  className={fieldClass}
                />
              </label>
            ))}
          </div>
        </section>
        <section className="rounded-xl border border-gray-200 bg-white p-5 dark:border-white/10 dark:bg-gray-900">
          <h2 className="mb-4 font-semibold text-green-600">Social profiles</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            {[
              ["facebook", "Facebook URL"],
              ["instagram", "Instagram URL"],
              ["tiktok", "TikTok URL"],
              ["x", "X URL"],
            ].map(([name, label]) => (
              <label
                key={name}
                className="grid gap-2 text-sm font-medium text-gray-700 dark:text-gray-200"
              >
                {label}
                <input
                  type="url"
                  value={form.socialLinks?.[name] || ""}
                  onChange={(e) => updateSocial(name, e.target.value)}
                  placeholder="https://..."
                  className={fieldClass}
                />
              </label>
            ))}
          </div>
        </section>
        <section className="rounded-xl border border-gray-200 bg-white p-5 dark:border-white/10 dark:bg-gray-900">
          <h2 className="mb-4 font-semibold text-green-600">
            Ordering options
          </h2>
          <label className="mb-4 grid max-w-xs gap-2 text-sm font-medium text-gray-700 dark:text-gray-200">
            Delivery fee (PKR)
            <input
              type="number"
              min="0"
              step="1"
              value={form.deliveryFee}
              onChange={(e) => updateField("deliveryFee", e.target.value)}
              className={fieldClass}
            />
          </label>
          <div className="grid gap-3 sm:grid-cols-2">
            {[
              ["allowDelivery", "Home delivery"],
              ["allowPickup", "Takeaway / pickup"],
              ["allowCashPayment", "Cash payment"],
              ["allowOnlinePayment", "Online payment (Safepay)"],
            ].map(([name, label]) => (
              <label
                key={name}
                className="flex items-center gap-3 rounded-lg border border-gray-200 p-3 text-sm text-gray-700 dark:border-white/10 dark:text-gray-200"
              >
                <input
                  type="checkbox"
                  checked={Boolean(form[name])}
                  onChange={(e) => updateField(name, e.target.checked)}
                  className="h-4 w-4 accent-green-600"
                />
                {label}
              </label>
            ))}
          </div>
          <p className="mt-4 text-xs text-gray-500 dark:text-gray-400">
            Safepay credentials are stored in the backend environment, never in
            this settings form. Configuration status:{" "}
            <span
              className={
                onlineConfigured
                  ? "font-semibold text-green-600"
                  : "font-semibold text-amber-600"
              }
            >
              {onlineConfigured
                ? "credentials detected"
                : "credentials missing"}
            </span>
            .
          </p>
        </section>
        <div className="flex justify-end">
          <PrimaryButton type="submit" loading={isSaving}>
            Save settings
          </PrimaryButton>
        </div>
      </form>
    </section>
  );
};
export default SettingsPage;
