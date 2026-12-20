/** The embeddable player URL for a YouTube link, or null for anything else. */
export function youTubeEmbedUrl(url?: string): string | null {
  if (!url) return null;
  const match = url.match(/^.*(youtu\.be\/|v\/|u\/\w\/|embed\/|shorts\/|watch\?v=|&v=)([^#&?]*).*/);
  return match && match[2].length === 11 ? `https://www.youtube.com/embed/${match[2]}` : null;
}

/** The still YouTube shows for a video, or null when the link is not a YouTube video. */
export function youTubeThumbnail(url?: string): string | null {
  const embed = youTubeEmbedUrl(url);
  return embed ? `https://i.ytimg.com/vi/${embed.split("/").pop()}/hqdefault.jpg` : null;
}
