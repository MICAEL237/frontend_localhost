import { useEffect, useState } from "react";
import { ThumbsUp } from "lucide-react";
import { userStore } from "../../../stores/user.store";
import { getMyVote, getVoteCount, submitVote } from "../services/vote.api";

type VoteButtonsProps = {
  signalementId: string;
  ownerId?: string;
  showCount?: boolean;
};

const VoteButtons = ({
  signalementId,
  ownerId,
  showCount = false,
}: VoteButtonsProps) => {
  const user = userStore((state) => state.user);
  const [voteState, setVoteState] = useState<{
    userId: string;
    signalementId: string;
    voted: boolean;
  }>();
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [error, setError] = useState("");
  const [voteCount, setVoteCount] = useState<number>();
  const [countError, setCountError] = useState("");
  const [countRefreshKey, setCountRefreshKey] = useState(0);
  const isOwner = Boolean(user?.id && user.id === ownerId);
  const voted = Boolean(
    user &&
      voteState?.userId === user.id &&
      voteState.signalementId === signalementId &&
      voteState.voted,
  );

  useEffect(() => {
    if (!user || isOwner) {
      return;
    }

    let active = true;

    getMyVote(signalementId)
      .then((result) => {
        if (active) {
          setVoteState({
            userId: user.id,
            signalementId,
            voted: result.data.voted,
          });
          setError("");
        }
      })
      .catch((voteError: unknown) => {
        if (active) {
          setError(
            voteError instanceof Error
              ? voteError.message
              : "Impossible de vérifier votre vote.",
          );
        }
      });

    return () => {
      active = false;
    };
  }, [signalementId, user, isOwner]);

  useEffect(() => {
    if (!showCount) {
      return;
    }

    let active = true;

    getVoteCount(signalementId)
      .then((result) => {
        if (active) {
          setVoteCount(result.data.count);
          setCountError("");
        }
      })
      .catch((countRequestError: unknown) => {
        if (active) {
          setCountError(
            countRequestError instanceof Error
              ? countRequestError.message
              : "Impossible de charger le nombre de votes.",
          );
        }
      });

    return () => {
      active = false;
    };
  }, [signalementId, showCount, countRefreshKey]);

  const handleVote = async () => {
    setSubmitting(true);
    setFeedback("");
    setError("");

    try {
      const result = await submitVote(signalementId);
      if (user) {
        setVoteState({
          userId: user.id,
          signalementId,
          voted: result.data.vote,
        });
      }
      setFeedback(result.message);
      if (showCount) {
        setCountRefreshKey((current) => current + 1);
      }
    } catch (voteError: unknown) {
      setError(
        voteError instanceof Error
          ? voteError.message
          : "Une erreur est survenue lors de l’enregistrement du vote.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  const countDisplay = showCount && (
    <p className="text-sm font-bold text-[#15803d]" aria-live="polite">
      {voteCount === undefined
        ? "Chargement du nombre de votes…"
        : `${voteCount} vote${voteCount === 1 ? "" : "s"}`}
    </p>
  );

  if (!user) {
    if (!showCount) {
      return null;
    }

    return (
      <div className="flex flex-col items-start gap-2">
        {countDisplay}
        {countError && (
          <p role="alert" className="text-sm text-red-700">
            {countError}
          </p>
        )}
      </div>
    );
  }

  return (
    <div className="flex flex-col items-start gap-2">
      <div className="flex items-center gap-3">
        <button
          type="button"
          aria-label={
            isOwner
              ? "Vous ne pouvez pas voter pour votre propre signalement"
              : voted
                ? "Vous avez voté pour ce signalement"
                : "Voter pour ce signalement"
          }
          aria-pressed={voted}
          disabled={submitting || isOwner}
          onClick={handleVote}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-slate-700 px-3 py-2 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <ThumbsUp
            size={18}
            className={voted ? "fill-blue-500 text-blue-500" : "fill-white text-white"}
          />
          Vote
        </button>
        {countDisplay}
      </div>
      {countError && showCount && (
        <p role="alert" className="text-sm text-red-700">
          {countError}
        </p>
      )}
      {isOwner && (
        <p className="text-sm text-slate-500">
          Vous ne pouvez pas voter pour votre propre signalement.
        </p>
      )}
      {feedback && (
        <p role="status" className="text-sm text-green-700">
          {feedback}
        </p>
      )}
      {error && (
        <p role="alert" className="text-sm text-red-700">
          {error}
        </p>
      )}
    </div>
  );
};

export default VoteButtons;