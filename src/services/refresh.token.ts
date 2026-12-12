const BASE_URL = import.meta.env.VITE_API_URL;

let refreshInProgress: Promise<boolean> | null = null;

export const RefreshToken = (): Promise<boolean> => {
  if (refreshInProgress) {
    return refreshInProgress;
  }

  refreshInProgress = (async () => {
    const response = await fetch(`${BASE_URL}/auth/refresh`, {
      method: "POST",
      credentials: "include",
    });

    return response.ok;
  })().finally(() => {
    refreshInProgress = null;
  });

  return refreshInProgress;
};

const GeneralApi = async (url: string, content: RequestInit) => {
  const makeRequest = () =>
    fetch(`${BASE_URL}/${url}`, {
      ...content,
      credentials: content.credentials ?? "include",
    });

  const response = await makeRequest();
  const endpointPath = url.split("?")[0];
  const refreshExcludedPrefixes = ["cat", "auth", "commune"];

  const isRefreshExcluded = refreshExcludedPrefixes.some(
    (prefix) =>
      endpointPath === prefix || endpointPath.startsWith(`${prefix}/`),
  );

  if (response.status !== 401 || isRefreshExcluded) {
    return response;
  }

  const refreshed = await RefreshToken();

  if (!refreshed) {
    return response;
  }

  return makeRequest();
};

export default GeneralApi;