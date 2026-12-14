// The gallery this copy was deployed from, read from the host's build environment.
// It only tags the optional upgrade links so we know which gallery a project came from.
function gallery() {
  const e = process.env;
  if (e.TENSORUST_CHANNEL) return e.TENSORUST_CHANNEL;
  if (e.VERCEL) return "vercel-templates";
  if (e.RAILWAY_PROJECT_ID || e.RAILWAY_ENVIRONMENT_NAME) return "railway-templates";
  if (e.RENDER) return "render-blueprints";
  if (e.NETLIFY) return "netlify-templates";
  if (e.REPL_ID || e.REPLIT_DEPLOYMENT) return "replit-templates";
  if (e.CF_PAGES || e.WORKERS_CI) return "cloudflare-templates";
  if (e.CODESPACES) return "codespaces";
  return "github-starter";
}

/** @type {import('next').NextConfig} */
const nextConfig = {
  env: { NEXT_PUBLIC_GALLERY: gallery() },
};

export default nextConfig;
