const BASE = import.meta.env.VITE_API_URL || "/api";

async function request(path, options = {}) {
  let res;
  try {
    res = await fetch(BASE + path, {
      headers: { "Content-Type": "application/json" },
      ...options,
      body: options.body ? JSON.stringify(options.body) : undefined,
    });
  } catch {
    throw new Error("Can't reach the server. Is the backend running?");
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || `Request failed (${res.status})`);
  return data;
}

export const api = {
  list: () => request("/books"),
  create: (book) => request("/books", { method: "POST", body: book }),
  update: (id, changes) => request(`/books/${id}`, { method: "PUT", body: changes }),
  remove: (id) => request(`/books/${id}`, { method: "DELETE" }),
};
