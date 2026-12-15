import api from "./internal";

export const getPublicSettings = async (config = {}) => {
  const response = await api.get("/site/settings", config);
  return response.data.settings;
};

export const searchSite = async (query, config = {}) => {
  const { limit = 12, ...requestConfig } = config;
  const response = await api.get("/site/search", {
    ...requestConfig,
    params: { ...requestConfig.params, q: query, limit },
  });
  return response.data;
};
