import "server-only";

/** Prévient le salon Discord de l'asso (facultatif, ne bloque jamais). */
export async function notifierDiscord(message: string): Promise<void> {
  const url = process.env.DISCORD_WEBHOOK_URL;
  if (!url) return;
  try {
    await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ content: message, allowed_mentions: { parse: [] } }),
      signal: AbortSignal.timeout(5000),
    });
  } catch (err) {
    console.error("[discord] notification impossible", err);
  }
}
