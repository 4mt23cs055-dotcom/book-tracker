export const GENRES = ["Fiction", "Classic", "Fantasy", "Sci-fi", "Mystery", "Non-fiction", "Self-help", "Biography", "Tech", "Poetry", "Other"];

export const STATUS = { want: "Want to read", reading: "Reading", finished: "Finished" };

export const SHELVES = [
  ["all", "All"],
  ["reading", "Reading"],
  ["want", "Want to read"],
  ["finished", "Finished"],
];

export const SORTS = {
  recent: ["Recently added", (a, b) => new Date(b.createdAt) - new Date(a.createdAt)],
  title: ["Title A–Z", (a, b) => a.title.localeCompare(b.title)],
  author: ["Author A–Z", (a, b) => a.author.localeCompare(b.author)],
  rating: ["Highest rated", (a, b) => b.rating - a.rating],
  progress: ["Most progress", (a, b) => pct(b) - pct(a)],
};

const enc = encodeURIComponent;

export const ONLINE_SOURCES = [
  { name: "Google Books", sub: "previews & ebooks", main: true, url: (q) => `https://www.google.com/search?tbm=bks&q=${enc(q)}` },
  { name: "Read free on Open Library", sub: "borrow or read", url: (q) => `https://openlibrary.org/search?q=${enc(q)}&mode=everything` },
  { name: "Project Gutenberg", sub: "free classics", url: (q) => `https://www.gutenberg.org/ebooks/search/?query=${enc(q)}` },
  { name: "Google search", sub: "free PDFs & reviews", url: (q) => `https://www.google.com/search?q=${enc(q + " book read online")}` },
];

export const readUrl = (b) =>
  b.link || `https://www.google.com/search?tbm=bks&q=${enc(`intitle:"${b.title}" inauthor:"${b.author}"`)}`;

export function pct(b) {
  return b.pages ? Math.min(100, Math.round((b.read / b.pages) * 100)) : 0;
}

// Saved in the browser: reading goal and grid/list view
export function loadPrefs() {
  try {
    return JSON.parse(localStorage.getItem("booktracker.prefs")) || {};
  } catch {
    return {};
  }
}
export function savePrefs(p) {
  try {
    localStorage.setItem("booktracker.prefs", JSON.stringify(p));
  } catch {
    /* storage unavailable */
  }
}
