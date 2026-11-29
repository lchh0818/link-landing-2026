import review from '../lib/review-images.generated.json';

export const palette = {ink:'#181a1c', blue:'#007dff', royal:'#1345b3', violet:'#8b6bff', pink:'#d946ef', white:'#fff'};
const gallery = review['2025'].photos;

export function eventPhoto(id: string) {
  const entry = gallery.find(photo => photo.id.startsWith(id + '-'));
  if (!entry) throw new Error('Missing Link Demo Day 2025 photo ' + id);
  return entry.image.src.slice(1);
}
