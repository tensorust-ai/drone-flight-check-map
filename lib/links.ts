/** Gallery this deployment came from (set at build time in next.config.mjs). */
export const GALLERY = process.env.NEXT_PUBLIC_GALLERY || "github-starter";

/** Adds the gallery tag and the template name to an upgrade link. */
export function tagged(url: string, template: string, channel: string = GALLERY): string {
  const u = new URL(url);
  u.searchParams.set("channel", channel);
  u.searchParams.set("utm_source", template);
  u.searchParams.set("utm_medium", "template");
  u.searchParams.set("utm_campaign", GALLERY);
  return u.toString();
}
