// Finds every photo in src/assets/photos and groups them by folder.
// Each folder = one category. The "cover" folder and loose photos are skipped.
import type { ImageMetadata } from 'astro';

const files = import.meta.glob<{ default: ImageMetadata }>(
  '../assets/photos/**/*.{jpg,jpeg,png,webp,JPG,JPEG,PNG,WEBP}',
  { eager: true }
);

export interface Photo {
  path: string;
  img: ImageMetadata;
}

export interface Category {
  slug: string; // used in the web address, e.g. "events"
  name: string; // shown on the page, e.g. "Events"
  photos: Photo[];
}

// "street-photography" -> "Street Photography"
export const formatName = (folder: string) =>
  folder.replace(/[-_]+/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());

const toSlug = (folder: string) =>
  folder.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

const groups = new Map<string, Photo[]>();
for (const path of Object.keys(files).sort()) {
  const parts = path.split('/');
  if (parts.length < 5) continue; // photo sitting directly in /photos: no category
  const folder = parts[parts.length - 2];
  if (folder.toLowerCase() === 'cover') continue;
  if (!groups.has(folder)) groups.set(folder, []);
  groups.get(folder)!.push({ path, img: files[path].default });
}

export const categories: Category[] = [...groups.entries()]
  .map(([folder, photos]) => ({ slug: toSlug(folder), name: formatName(folder), photos }))
  .sort((a, b) => a.name.localeCompare(b.name));

export const totalPhotos = categories.reduce((n, c) => n + c.photos.length, 0);
