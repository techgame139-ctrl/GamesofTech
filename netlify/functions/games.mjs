import { getStore } from "@netlify/blobs";
import { isAdmin, json } from "./auth.mjs";

const STORE = "games-of-tech-files";
const INDEX_KEY = "games-index.json";
const store = () => getStore(STORE);
async function readIndex() {
  const raw = await store().get(INDEX_KEY, { type: "json" });
  return Array.isArray(raw) ? raw : [];
}
async function writeIndex(items) {
  await store().set(INDEX_KEY, JSON.stringify(items));
}
export default async (request) => {
  const url = new URL(request.url);
  const id = url.searchParams.get("id");
  try {
    if (request.method === "GET") return json(await readIndex());

    if (request.method === "POST") {
      if (!isAdmin(request)) return json({ error: "Admin login required." }, 401);

      if (url.searchParams.has("part")) {
        if (!id || !/^[a-f0-9-]{20,50}$/i.test(id)) return json({ error: "Invalid upload ID." }, 400);
        const part = Number(url.searchParams.get("part"));
        if (!Number.isInteger(part) || part < 0 || part > 2000) return json({ error: "Invalid chunk number." }, 400);
        const bytes = await request.arrayBuffer();
        if (!bytes.byteLength || bytes.byteLength > 4 * 1024 * 1024) return json({ error: "Invalid chunk size." }, 400);
        await store().set(`parts/${id}/${part}`, bytes);
        return json({ ok: true });
      }

      if (url.searchParams.has("complete")) {
        const data = await request.json();
        if (!data.id || !/^[a-f0-9-]{20,50}$/i.test(data.id) ||
            !["shooting","adventure","horror"].includes(data.category) ||
            typeof data.name !== "string" || !data.name.trim() ||
            typeof data.fileName !== "string" || !data.fileName.toLowerCase().endsWith(".zip") ||
            !Number.isInteger(data.totalChunks) || data.totalChunks < 1 || data.totalChunks > 2001 ||
            !Number.isFinite(data.size) || data.size < 1) return json({ error: "Game details are invalid." }, 400);
        for (let i=0; i<data.totalChunks; i++) {
          if (!await store().get(`parts/${data.id}/${i}`, { type: "arrayBuffer" })) return json({ error: "Upload incomplete. Please try again." }, 400);
        }
        const items = await readIndex();
        if (items.some(g => g.id === data.id)) return json({ error: "This upload already exists." }, 409);
        items.push({
          id: data.id, name: data.name.trim().slice(0,100), category: data.category,
          fileName: data.fileName.replace(/[\\/\r\n"]/g, "_").slice(0,180),
          size: data.size, totalChunks: data.totalChunks, createdAt: new Date().toISOString()
        });
        await writeIndex(items);
        return json({ ok: true });
      }
      return json({ error: "Unknown upload action." }, 400);
    }

    if (request.method === "DELETE") {
      if (!isAdmin(request)) return json({ error: "Admin login required." }, 401);
      if (!id) return json({ error: "Missing game ID." }, 400);
      const items = await readIndex();
      const game = items.find(g => g.id === id);
      if (!game) return json({ error: "Game not found." }, 404);
      for (let i=0; i<game.totalChunks; i++) await store().delete(`parts/${id}/${i}`);
      await writeIndex(items.filter(g => g.id !== id));
      return json({ ok: true });
    }
    return json({ error: "Method not allowed." }, 405);
  } catch (error) {
    return json({ error: "Storage error: " + (error?.message || "unknown error") }, 500);
  }
};
