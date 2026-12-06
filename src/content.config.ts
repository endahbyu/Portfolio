import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { DISCIPLINES } from './consts';

// Satu file .md / .mdx di src/content/projects = satu case study.
const projects = defineCollection({
  loader: glob({ pattern: '**/[^_]*.{md,mdx}', base: './src/content/projects' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      summary: z.string(),
      discipline: z.enum(DISCIPLINES),
      year: z.number().int(),
      client: z.string().optional(),
      role: z.string().optional(),
      tags: z.array(z.string()).default([]),
      cover: image().optional(),
      coverAlt: z.string().optional(),
      // Extra images for the Work globe cluster (cover + up to 5 of these = 6 tiles).
      gallery: z.array(image()).max(5).default([]),
      featured: z.boolean().default(false),
      draft: z.boolean().default(false),
      // angka kecil tampil duluan; kalau sama, diurutkan by year (terbaru dulu)
      order: z.number().default(100),
    }),
});

export const collections = { projects };
