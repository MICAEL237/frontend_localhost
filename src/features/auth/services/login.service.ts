import type { LoginType } from "../schemas/login.schema";
import GeneralApi from "../../../services/refresh.token";

const LoginApi = async (
  data: LoginType,
): Promise<{ success: boolean; message?: string }> => {
  try {
    const response = await GeneralApi("auth/login", {
      method: "POST",
      body: JSON.stringify(data),
      credentials: "include",
      cache: "no-store",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
    });

    let result: { success?: boolean; message?: string } = {};
    try {
      result = await response.json();
    } catch {
      if (!response.ok) {
        throw new Error(
          response.status === 429
            ? "Trop de tentatives de connexion. Réessayez dans 15 minutes."
            : "Le serveur a renvoyé une réponse invalide.",
        );
      }
    }

    if (!response.ok) {
      if (response.status === 429) {
        throw new Error(
          result.message ||
            "Trop de tentatives de connexion. Réessayez dans 15 minutes.",
        );
      }
      throw new Error(
        result.message || "Email ou mot de passe incorrect.",
      );
    }

    return {
      success: result.success ?? false,
      message: result.message,
    };
  } catch (error) {
    if (error instanceof Error) {
      if (
        error.message.toLowerCase().includes("failed to fetch") ||
        error.message.toLowerCase().includes("network")
      ) {
        throw new Error("Impossible de joindre le serveur.");
      }
      throw error;
    }

    throw new Error("Impossible de joindre le serveur.");
  }
};

export default LoginApi