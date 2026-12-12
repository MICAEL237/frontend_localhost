import { z } from "zod";

export const voteSchema = z.object({
  signalementId: z.string().min(1),
  vote: z.literal(true),
});

export const voteStatusResponseSchema = z.object({
  success: z.literal(true),
  data: z.object({
    signalementId: z.string(),
    voted: z.boolean(),
  }),
});

export const voteCountResponseSchema = z.object({
  success: z.literal(true),
  data: z.object({
    signalementId: z.string(),
    count: z.number().int().nonnegative(),
  }),
});

export const voteResponseSchema = z.object({
  success: z.literal(true),
  message: z.string(),
  data: z.object({
    userId: z.string(),
    signalementId: z.string(),
    vote: z.boolean(),
    dateVote: z.string(),
  }),
});

export type VoteBody = z.infer<typeof voteSchema>;
export type VoteResponse = z.infer<typeof voteResponseSchema>;
export type VoteStatusResponse = z.infer<typeof voteStatusResponseSchema>;
export type VoteCountResponse = z.infer<typeof voteCountResponseSchema>;
