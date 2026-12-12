
import GeneralApi from "../../../services/refresh.token";

const ApiCreateSign = async (data: FormData): Promise<Response> => {
  const response = await GeneralApi("sign", {
    method: "POST",
    credentials: "include",
    body: data,
  });

  const result = await response.json().catch(() => undefined);
  if (!response.ok || result?.success === false) {
    throw new Error(
      result?.message || "La création du signalement a échoué.",
    );
  }

  return response;
};

export default ApiCreateSign;