import { getStore } from "@netlify/blobs";
const STORE = "games-of-tech-files";
function error(message, status=404) {
  return new Response(message, { status, headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
export default async (request) => {
  if (request.method !== "GET") return error("Method not allowed", 405);
  const id = new URL(request.url).searchParams.get("id");
  if (!id || !/^[a-f0-9-]{20,50}$/i.test(id)) return error("Invalid game ID.");
  try {
    const store = getStore(STORE);
    const items = await store.get("games-index.json", { type: "json" });
    const game = Array.isArray(items) ? items.find(g => g.id === id) : null;
    if (!game) return error("Game not found.");
    let part = 0;
    const stream = new ReadableStream({
      async pull(controller) {
        try {
          if (part >= game.totalChunks) { controller.close(); return; }
          const data = await store.get(`parts/${id}/${part}`, { type: "arrayBuffer" });
          if (!data) { controller.error(new Error("A game file part is missing.")); return; }
          controller.enqueue(new Uint8Array(data));
          part++;
        } catch (e) { controller.error(e); }
      }
    });
    const safeName = String(game.fileName || "game.zip").replace(/["\r\n]/g, "_");
    return new Response(stream, { headers: {
      "Content-Type": "application/zip",
      "Content-Disposition": `attachment; filename="${safeName}"`,
      "Cache-Control": "no-store"
    }});
  } catch {
    return error("Download error. Please try again.", 500);
  }
};
