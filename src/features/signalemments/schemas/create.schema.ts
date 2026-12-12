import z, { string } from "zod";

export const SchemaSigna = z.object({
  id: z.string().optional(),
  description: z.string("Description du probleme obligatoire").min(4).max(600),
  lieu: z.string().min(4),
  categorie: z.string("veuillez mentionner une categorie"),
  commune: z.string("pas de commune"),
  latitude: z.string(),
  longitude: z.string()
});

export const SchemaSignaO = z.object({
  id: z.string().optional(),
  description: z.string("Description du probleme obligatoire").min(4).max(600),
  lieu: z.string().min(4),
  categorie: z.string("veuillez mentionner une categorie"),
  commune: z.string("pas de commune"),
  image: z.string(),

  latitude: z.string(),
  longitude: z.string(),
  creer_le: string(),
  mod_lw: string(),
  status: z.string()
});
export type TypeSigna = z.infer<typeof SchemaSigna>;

export type TypeISigna = z.input<typeof SchemaSigna>;
export type TypeOSigna = z.output<typeof SchemaSignaO>;
