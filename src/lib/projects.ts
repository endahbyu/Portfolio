import { getCollection, type CollectionEntry } from 'astro:content';
import type { Discipline } from '@/consts';

type Project = CollectionEntry<'projects'>;

const byOrder = (a: Project, b: Project) =>
  a.data.order - b.data.order || b.data.year - a.data.year;

/** Semua project yang sudah publish (draft hanya muncul saat `npm run dev`). */
export async function getProjects(discipline?: Discipline) {
  const all = await getCollection('projects', ({ data }) => {
    if (data.draft && import.meta.env.PROD) return false;
    return discipline ? data.discipline === discipline : true;
  });
  return all.sort(byOrder);
}

export async function getFeaturedProjects() {
  return (await getProjects()).filter((p) => p.data.featured);
}
