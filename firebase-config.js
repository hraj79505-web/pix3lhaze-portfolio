export const firebaseConfig = {
  apiKey: "AIzaSyAfHxwtkAmN6zgTSJBDPQ4gDrXD5DGVnZQ",
  authDomain: "pix3lhaze-portfolio.firebaseapp.com",
  projectId: "pix3lhaze-portfolio",
  storageBucket: "pix3lhaze-portfolio.firebasestorage.app",
  messagingSenderId: "44806171320",
  appId: "1:44806171320:web:331887f2181e73ca17224d",
  measurementId: "G-GW59MEWR93"
};

export const ADMIN_EMAIL = "hraj79505@gmail.com";

export function isSafeMediaUrl(url) {
  if (typeof url !== "string") return false;
  const trimmed = url.trim();
  if (!trimmed) return false;
  return trimmed.startsWith("https://") || trimmed.startsWith("videos/") || trimmed.startsWith("images/");
}

export const SEED_WORKS = [
  {
    title: "Madhuram '26",
    subtitle: "Cultural event film · stage energy & beat-synced edit",
    lightboxTitle: "Madhuram '26 — Cultural Event Edit",
    lightboxDesc: "High-energy stage performance & beat-synced video edit",
    category: "video",
    mediaType: "video",
    tag: "Event Edit",
    mediaUrl: "videos/video1.mp4",
    thumbUrl: "videos/thumb_madhuram_hero.webp",
    alt: "Madhuram '26 live stage performance",
    featured: true,
    published: true,
    order: 1
  },
  {
    title: "Video Edit #2",
    subtitle: "Color-graded & beat-synced reel · 4K 60fps",
    lightboxTitle: "Video Edit #2 — Commercial Reel",
    lightboxDesc: "Color graded & beat-synced edit · 4K 60fps",
    category: "video",
    mediaType: "video",
    tag: "Video Edit",
    mediaUrl: "videos/video2_web.mp4",
    thumbUrl: "videos/thumb2.webp",
    alt: "Misty railway locomotive commercial edit frame",
    featured: false,
    published: true,
    order: 2
  },
  {
    title: "Cinematography Reel #1",
    subtitle: "Shot & directed by @pix3lhaze · 4K 60fps",
    lightboxTitle: "Cinematography Reel #1",
    lightboxDesc: "Shot & Directed by Himanshu Raj (@pix3lhaze) · 4K 60fps",
    category: "cine",
    mediaType: "video",
    tag: "Cinematography",
    mediaUrl: "videos/cine1.mp4",
    thumbUrl: "videos/thumb_cine1.webp",
    alt: "Cinematography Reel #1 outdoor moving shot",
    featured: false,
    published: true,
    order: 3
  },
  {
    title: "Photography #1",
    subtitle: "Vintage study · natural light & texture",
    lightboxTitle: "Photography #1 — Vintage Study",
    lightboxDesc: "Still photography by Himanshu Raj (@pix3lhaze)",
    category: "photo",
    mediaType: "image",
    tag: "Photography",
    mediaUrl: "images/photo1_web.webp",
    thumbUrl: "images/photo1_web.webp",
    alt: "Vintage white Ambassador car still photograph",
    featured: false,
    published: true,
    order: 4
  },
  {
    title: "Landscape & Aesthetics",
    subtitle: "Atmosphere, color & composition",
    lightboxTitle: "Photography #2 — Visual Aesthetics",
    lightboxDesc: "Landscape & Visual Aesthetics by Himanshu Raj",
    category: "photo",
    mediaType: "image",
    tag: "Photography",
    mediaUrl: "images/photo2_web.webp",
    thumbUrl: "images/photo2_web.webp",
    alt: "Sculpture framed beneath sunlit trees",
    featured: false,
    published: true,
    order: 5
  }
];
