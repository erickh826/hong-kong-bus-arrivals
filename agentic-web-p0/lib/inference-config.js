// Preview-only, free-model configuration. Never expose key in a browser bundle.
export function previewConfig(env=process.env) {
  const hostname=env.VERCEL_URL || "";
  const model=env.OPENROUTER_MODEL || "";
  const active=env.P1_PREVIEW_ENABLED==="1" && env.VERCEL_ENV==="preview"
    && /^[a-z0-9-]+\.vercel\.app$/i.test(hostname)
    && /^[a-z0-9_.-]+\/[a-z0-9_.:-]+:free$/i.test(model)
    && !!env.OPENROUTER_API_KEY;
  return active ? {origin:"https://"+hostname,model,key:env.OPENROUTER_API_KEY} : null;
}

