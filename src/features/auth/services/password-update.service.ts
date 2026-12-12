import GeneralApi from "../../../services/refresh.token";

const readResponse = async (response: Response, fallbackMessage: string) => {
  const text = await response.text();
  let payload: unknown;

  if (text) {
    try {
      payload = JSON.parse(text);
    } catch {
      payload = text;
    }
  }

  const message =
    typeof payload === "object" && payload !== null
      ? "message" in payload && typeof payload.message === "string"
        ? payload.message
        : "error" in payload && typeof payload.error === "string"
          ? payload.error
          : ""
      : typeof payload === "string"
        ? payload
        : "";

  if (!response.ok) {
    throw new Error(message || fallbackMessage);
  }

  return message;
};

export const requestPasswordUpdateCode = async () => {
  const response = await GeneralApi("users/updatepassword/otp", {
    method: "POST",
  });
  return readResponse(response, "Impossible d’envoyer le code de vérification.");
};

export const verifyPasswordUpdateCode = async (code: string) => {
  const response = await GeneralApi("users/updatepassword/verify", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ code }),
  });
  return readResponse(response, "Le code de vérification est invalide.");
};

export const updatePassword = async (password: string) => {
  const response = await GeneralApi("users/updatepassword", {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ password }),
  });
  return readResponse(response, "Impossible de modifier le mot de passe.");
};
