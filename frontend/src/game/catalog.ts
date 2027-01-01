import { Song } from "./types";

export const TREESH_URL = "https://treesh.app/content/songs";
const ACCENTS = ["#9328FF", "#3B9EFF", "#FF4DA6", "#C77DFF", "#F0A500", "#22D3A5"];
const decode = (s: string) => s.replace(/&amp;/g, "&").replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&apos;/g, "'");
const attr = (tag: string, name: string) => { const m = tag.match(new RegExp(`data-${name}="([^"]*)"`)); return m ? decode(m[1]) : ""; };
const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

// Full Treesh catalog is published as HTML at /content/songs. Each <ul class="song"> carries
// data-track / data-artist / data-mp3 (playable audio) / data-coverart. We parse it with regex (no DOM in RN).
export function parseTreeshSongs(html: string): Song[] {
  const out: Song[] = []; const used = new Set<string>();
  const tags = html.match(/<ul[^>]*class="song"[^>]*>/g) || [];
  tags.forEach((tag, i) => {
    const title = attr(tag, "track"); const audioUrl = attr(tag, "mp3");
    if (!title || !audioUrl) return;
    const artist = attr(tag, "artist");
    let id = slug(`${artist}-${title}`) || `track-${i}`;
    while (used.has(id)) id = `${id}-${i}`;
    used.add(id);
    out.push({ id, title, artist: artist || "Treesh Artist", source: "treesh", uri: audioUrl, coverArt: attr(tag, "coverart") || undefined, accent: ACCENTS[i % ACCENTS.length], genre: attr(tag, "genre") || undefined });
  });
  return out;
}

const TARGET = "https://treesh.app/content/songs";
// Direct works on phones and on treesh.app itself. Any other web address is blocked by the browser, so it asks our own server.
const SOURCES = [TARGET, `${process.env.EXPO_PUBLIC_BACKEND_URL ?? ""}/api/catalog`];

export async function fetchTreeshCatalog(): Promise<Song[]> {
  for (const url of SOURCES) {
    try {
      const res = await fetch(url, { headers: { Accept: "*/*" } });
      if (!res.ok) continue;
      const songs = parseTreeshSongs(await res.text());
      if (songs.length) return songs;
    } catch {}
  }
  throw new Error("Catalog unavailable");
}
