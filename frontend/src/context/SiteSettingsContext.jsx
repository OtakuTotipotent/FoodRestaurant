import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { getPublicSettings } from "../api/site";

const FALLBACK_SETTINGS = {
  restaurantName: "FoodRest",
  phone: "+92 315 4070154",
  whatsapp: "+92 315 4070154",
  email: "foodrest@foodrest.com",
  address: "Samipur, near Bhagal Major Canal, Main Road Layyah",
  openingHours: "24/7",
  socialLinks: {},
  deliveryFee: 0,
  allowDelivery: true,
  allowPickup: true,
  allowCashPayment: true,
  allowOnlinePayment: true,
  onlinePaymentsAvailable: false,
};

const SiteSettingsContext = createContext({
  settings: FALLBACK_SETTINGS,
  isLoading: true,
});

export const SiteSettingsProvider = ({ children }) => {
  const [settings, setSettings] = useState(FALLBACK_SETTINGS);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;
    getPublicSettings()
      .then((data) => {
        if (active && data) setSettings({ ...FALLBACK_SETTINGS, ...data });
      })
      .catch(() => {})
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const value = useMemo(
    () => ({
      settings,
      isLoading,
      refreshSettings: async () => {
        const data = await getPublicSettings();
        setSettings({ ...FALLBACK_SETTINGS, ...data });
        return data;
      },
    }),
    [settings, isLoading],
  );

  return (
    <SiteSettingsContext.Provider value={value}>
      {children}
    </SiteSettingsContext.Provider>
  );
};

export const useSiteSettings = () => useContext(SiteSettingsContext);
