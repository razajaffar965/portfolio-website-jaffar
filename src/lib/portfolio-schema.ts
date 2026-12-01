import { z } from "zod";

const text = z.string().trim().min(1).max(6000);

const url = z
  .string()
  .max(2048)
  .refine(
    (value) =>
      value === "" ||
      value.startsWith("/__l5e/assets-v1/") ||
      value.startsWith("/media/") ||
      (value.startsWith("/") && !value.startsWith("//")) ||
      /^https:\/\/[^\s]+$/.test(value),
    "Use an HTTPS media URL or a local public asset path",
  );

export const portfolioSchema = z.object({
  name: text,
  email: z.email(),
  phone: text,
  location: text,
  resumeUrl: url,
  summary: text,
  about: text,
  goal: text,
  skills: z
    .array(z.object({ title: text, items: z.array(text).max(40), note: text }))
    .max(15),
  projects: z
  .array(
    z.object({
      name: text,
      description: text,
      technologies: z.array(text).max(40),
      status: text,
      platform: text,
      imageUrl: url.default(""),
    }),
  )
  .max(50),
  experience: z
    .array(
      z.object({
        title: text,
        organization: text,
        duration: text,
        points: z.array(text).max(30),
      }),
    )
    .max(30),
  education: z
    .array(z.object({ title: text, organization: text, detail: text }))
    .max(30),
  training: z.object({
    title: text,
    organization: text,
    duration: text,
    description: text,
  }),
  languages: z.array(z.object({ name: text, level: text })).max(20),
  portraitUrl: url.default(""),
  projectImageUrl: url.default(""),
  projectVideoUrl: url.default(""),
});

export type PortfolioContent = z.infer<typeof portfolioSchema>;
