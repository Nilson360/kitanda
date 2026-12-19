// Chamada pelo Database Webhook: INSERT em public.notifications.
// Cabeçalho exigido: x-webhook-secret = WEBHOOK_SECRET (definido no webhook e em `supabase secrets`).
// Configurar no painel: Database › Webhooks › Create › tabela notifications, evento Insert,
// tipo "Supabase Edge Functions", função send-push, cabeçalho x-webhook-secret.
// No config.toml desta função: verify_jwt = false (a autenticação é o segredo).

import { adminClient, json, sameSecret } from "../_shared/admin.ts";
import { sendToToken, serviceAccount } from "../_shared/fcm.ts";

type NotificationRow = {
  id: string; user_id: string; type: string; title: string; body: string; data: Record<string, unknown>;
};

const PREF_BY_TYPE: Record<string, "daily_suggestion" | "region_news" | "recipe_activity" | null> = {
  daily_suggestion: "daily_suggestion",
  region_new_recipe: "region_news",
  recipe_rated: "recipe_activity",
  recipe_published: "recipe_activity",
  recipe_rejected: "recipe_activity",
  system: null,
};

Deno.serve(async (req) => {
  if (!sameSecret(req.headers.get("x-webhook-secret"), Deno.env.get("WEBHOOK_SECRET"))) {
    return json({ error: "não autorizado" }, 401);
  }
  const payload = await req.json();
  const n: NotificationRow | undefined = payload?.record;
  if (payload?.type !== "INSERT" || !n) return json({ skipped: "não é um INSERT" });

  const db = adminClient();

  const pref = PREF_BY_TYPE[n.type];
  if (pref) {
    const { data: prefs } = await db.from("notification_prefs").select(pref).eq("user_id", n.user_id).maybeSingle();
    if (prefs && (prefs as Record<string, boolean>)[pref] === false) return json({ skipped: "preferência desligada" });
  }

  const { data: tokens, error } = await db.from("push_tokens").select("token").eq("user_id", n.user_id);
  if (error) return json({ error: error.message }, 500);
  if (!tokens?.length) return json({ sent: 0 });

  const data: Record<string, string> = { notificationId: n.id, type: n.type };
  for (const [k, v] of Object.entries(n.data ?? {})) data[k] = typeof v === "string" ? v : JSON.stringify(v);

  const sa = serviceAccount();
  const results = await Promise.all(tokens.map((t) => sendToToken(sa, t.token, { title: n.title, body: n.body, data })));

  const dead = results.filter((r) => r.unregistered).map((r) => r.token);
  if (dead.length) await db.from("push_tokens").delete().in("token", dead);

  const failed = results.filter((r) => !r.ok && !r.unregistered);
  if (failed.length) console.error("FCM falhou", failed.map((f) => f.error));

  return json({ sent: results.filter((r) => r.ok).length, removed: dead.length, failed: failed.length });
});
