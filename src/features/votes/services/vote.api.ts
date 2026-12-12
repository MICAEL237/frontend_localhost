import GeneralApi from "../../../services/refresh.token";
import { DEFAULT_PAGE_SIZE, paginationQuery } from "../../../services/pagination";
import {
  voteCountResponseSchema,
  voteResponseSchema,
  voteStatusResponseSchema,
  type VoteBody,
  type VoteCountResponse,
  type VoteResponse,
  type VoteStatusResponse,
} from "../schemas/vote.schema";

const readPayload = async (response: Response): Promise<unknown> => {
  try {
    return await response.json();
  } catch {
    throw new Error("La réponse du serveur est invalide.");
  }
};

const getErrorMessage = (payload: unknown): string | undefined => {
  if (
    typeof payload === "object" &&
    payload !== null &&
    "message" in payload &&
    typeof payload.message === "string"
  ) {
    return payload.message;
  }
};

export const submitVote = async (
  signalementId: string,
): Promise<VoteResponse> => {
  const body: VoteBody = { signalementId, vote: true };
  const response = await GeneralApi("votes", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });
  const payload = await readPayload(response);

  if (!response.ok) {
    throw new Error(
      getErrorMessage(payload) ?? "Impossible d’enregistrer le vote.",
    );
  }

  const result = voteResponseSchema.safeParse(payload);
  if (!result.success) {
    throw new Error("La réponse du serveur pour le vote est invalide.");
  }

  return result.data;
};

export const getMyVote = async (
  signalementId: string,
): Promise<VoteStatusResponse> => {
  const response = await GeneralApi(
    `votes/signalement/${encodeURIComponent(signalementId)}/me`,
    {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
    },
  );
  const payload = await readPayload(response);

  if (!response.ok) {
    throw new Error(
      getErrorMessage(payload) ?? "Impossible de vérifier votre vote.",
    );
  }

  const result = voteStatusResponseSchema.safeParse(payload);
  if (!result.success) {
    throw new Error("La réponse du serveur pour votre vote est invalide.");
  }

  return result.data;
};

export const getVoteCount = async (
  signalementId: string,
): Promise<VoteCountResponse> => {
  const response = await GeneralApi(
    `votes/signalement/${encodeURIComponent(signalementId)}/count`,
    {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
    },
  );
  const payload = await readPayload(response);

  if (!response.ok) {
    throw new Error(
      getErrorMessage(payload) ?? "Impossible de charger le nombre de votes.",
    );
  }

  const result = voteCountResponseSchema.safeParse(payload);
  if (!result.success) {
    throw new Error("La réponse du serveur pour le nombre de votes est invalide.");
  }

  return result.data;
};

export const getMyVotes = (page = 1, limit = DEFAULT_PAGE_SIZE) =>
  GeneralApi(`votes/me${paginationQuery(page, limit)}`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
    },
  });

export const getAbusiveReports = (page = 1, limit = DEFAULT_PAGE_SIZE) =>
  GeneralApi(`users/abusive${paginationQuery(page, limit)}`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
    },
  });