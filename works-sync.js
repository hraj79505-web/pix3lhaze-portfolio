import { initializeApp } from "https://www.gstatic.com/firebasejs/11.6.1/firebase-app.js";
import {
  getFirestore,
  collection,
  query,
  where,
  orderBy,
  getDocs
} from "https://www.gstatic.com/firebasejs/11.6.1/firebase-firestore.js";
import { firebaseConfig, isSafeMediaUrl } from "./firebase-config.js";

function buildWorkCard(work, idx) {
  const article = document.createElement("article");
  article.className = "work-card is-visible" + (work.featured ? " is-featured" : "");
  article.dataset.category = work.category;

  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "work-trigger";
  btn.dataset.cursor = work.mediaType === "image" ? "view" : "watch";
  btn.addEventListener("click", () => {
    if (typeof window.openLightbox === "function") {
      window.openLightbox(
        work.lightboxTitle || work.title,
        work.lightboxDesc || work.subtitle || "",
        work.mediaUrl,
        work.mediaType
      );
    }
  });

  const media = document.createElement("div");
  media.className = "work-media";

  const img = document.createElement("img");
  img.src = work.thumbUrl;
  img.alt = work.alt || work.title;
  img.loading = "lazy";
  img.decoding = "async";
  img.width = 1280;
  img.height = 720;
  media.appendChild(img);

  const kind = document.createElement("span");
  kind.className = "work-kind";
  kind.setAttribute("aria-hidden", "true");
  if (work.mediaType === "image") {
    kind.textContent = "Photo";
  } else {
    kind.innerHTML = '<svg viewBox="0 0 24 24" width="13" height="13" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>Video';
  }
  media.appendChild(kind);

  const meta = document.createElement("div");
  meta.className = "work-meta";

  const num = document.createElement("span");
  num.className = "work-num meta";
  num.textContent = String(idx + 1).padStart(2, "0");

  const copy = document.createElement("div");
  copy.className = "work-copy";

  const title = document.createElement("h3");
  title.className = "work-title";
  title.textContent = work.title;

  const desc = document.createElement("p");
  desc.className = "work-desc";
  desc.textContent = work.subtitle || "";

  copy.appendChild(title);
  copy.appendChild(desc);

  const tag = document.createElement("span");
  tag.className = "work-tag";
  tag.textContent = work.tag;

  meta.appendChild(num);
  meta.appendChild(copy);
  meta.appendChild(tag);

  btn.appendChild(media);
  btn.appendChild(meta);
  article.appendChild(btn);
  return article;
}

async function syncWorksFromFirestore() {
  const list = document.getElementById("worksList");
  if (!list) return;

  try {
    const app = initializeApp(firebaseConfig);
    const db = getFirestore(app);
    const q = query(
      collection(db, "works"),
      where("published", "==", true),
      orderBy("order", "asc")
    );
    const snap = await getDocs(q);
    if (snap.empty) return;

    const works = [];
    snap.forEach(docSnap => {
      const d = docSnap.data();
      if (!isSafeMediaUrl(d.mediaUrl) || !isSafeMediaUrl(d.thumbUrl)) return;
      works.push(d);
    });
    if (!works.length) return;

    const frag = document.createDocumentFragment();
    works.forEach((w, i) => frag.appendChild(buildWorkCard(w, i)));
    list.innerHTML = "";
    list.appendChild(frag);

    if (typeof window.refreshWorksUI === "function") {
      window.refreshWorksUI();
    }
  } catch (err) {
    // Keep the static fallback works visible if Firestore isn't seeded or offline.
    console.warn("Portfolio sync skipped:", err && err.message ? err.message : err);
  }
}

syncWorksFromFirestore();
