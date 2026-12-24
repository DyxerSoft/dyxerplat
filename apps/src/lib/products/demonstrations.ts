export const DEMO_PRESETS = ["dyxercrm", "dyxersales", "dyxersales-inmobiliaria", "dyxerflow", "dyxeranalytics", "pigim", "bespaerp"] as const;
export type DemoPreset = typeof DEMO_PRESETS[number];
export type GifUpload = { fileName: string; mimeType: "image/gif"; dataBase64: string };
export type DemoFields = {
  youtubeEnabled: boolean;
  youtubeUrl: string | null;
  demoTitle: string;
  demoGifMediaId: string | null;
  demoPreset: string | null;
  demoSecondaryTitle: string | null;
  demoSecondaryGifMediaId: string | null;
  demoSecondaryPreset: string | null;
};
export type DemoConfig = { title: string; gifUrl: string | null; posterUrl: string | null };
export const MAX_GIF_SIZE = 1 * 1024 * 1024;

export function isYouTubeUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === "https:" && !url.username && !url.password && !url.port &&
      ["youtube.com", "www.youtube.com", "m.youtube.com", "youtu.be"].includes(url.hostname) &&
      url.pathname !== "/";
  } catch { return false; }
}

function resolveDemo(title: string, mediaId?: string | null, preset?: string | null): DemoConfig {
  const known = DEMO_PRESETS.find(value => value === preset);
  return {
    title,
    gifUrl: mediaId ? `/api/v1/media/${mediaId}` : known ? `/demos/${known}-demo.gif` : null,
    posterUrl: !mediaId && known ? `/demos/${known}-poster.webp` : null
  };
}

export function publicDemonstrations(product: Partial<DemoFields> | null, slug: string) {
  const primary = resolveDemo(product?.demoTitle || (slug === "dyxersales" ? "Comercio electrónico" : "Recorrido del producto"), product?.demoGifMediaId, product?.demoPreset);
  const secondary = product?.demoSecondaryTitle || product?.demoSecondaryGifMediaId || product?.demoSecondaryPreset || slug === "dyxersales"
    ? resolveDemo(product?.demoSecondaryTitle || "Inmobiliaria", product?.demoSecondaryGifMediaId, product?.demoSecondaryPreset) : null;
  return {
    demos: secondary ? [primary, secondary] : [primary],
    youtubeEnabled: product?.youtubeEnabled === true,
    youtubeUrl: product?.youtubeUrl && isYouTubeUrl(product.youtubeUrl) ? product.youtubeUrl : null
  };
}
