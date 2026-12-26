export function videoEmbedUrl(input: string): string | null {
  if (!input) return null;
  try {
    const url = new URL(input);
    if (url.hostname.includes("youtube.com")) {
      const id = url.searchParams.get("v");
      if (id && /^[\w-]{6,20}$/.test(id)) {
        return `https://www.youtube-nocookie.com/embed/${id}`;
      }
      if (url.pathname.startsWith("/embed/")) {
        return `https://www.youtube-nocookie.com${url.pathname}`;
      }
    }
    if (url.hostname === "youtu.be") {
      const id = url.pathname.replace("/", "");
      if (/^[\w-]{6,20}$/.test(id)) {
        return `https://www.youtube-nocookie.com/embed/${id}`;
      }
    }
    if (url.hostname.includes("vimeo.com")) {
      const match = url.pathname.match(/\/(\d{6,12})/);
      if (match) return `https://player.vimeo.com/video/${match[1]}`;
    }
  } catch {
    return null;
  }
  return null;
}

export function isDirectAudio(input: string): boolean {
  return /\.(mp3|wav|ogg|m4a|aac|flac)(\?.*)?$/i.test(input);
}

export function isDirectVideo(input: string): boolean {
  return /\.(mp4|webm|mov|m4v)(\?.*)?$/i.test(input);
}
