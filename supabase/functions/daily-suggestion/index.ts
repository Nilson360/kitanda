// Chamada pelo pg_cron a cada 15 minutos (ver fim da migração).
// Cabeçalho exigido: x-cron-secret = CRON_SECRET. config.toml: verify_jwt = false.
// Para cada pessoa cuja hora da sugestão chegou: escolhe uma receita, cria a notificação
// (o webhook de notifications faz o envio) e regista o envio do dia.

import { adminClient, json, sameSecret } from "../_shared/admin.ts";

function fmtMinutes(m: number | null): string {
  if (!m) return "";
  if (m < 60) return `${m} min`;
  const h = Math.floor(m / 60), r = m % 60;
  return r ? `${h}h${String(r).padStart(2, "0")}` : `${h}h`;
}

Deno.serve(async (req) => {
  if (!sameSecret(req.headers.get("x-cron-secret"), Deno.env.get("CRON_SECRET"))) {
    return json({ error: "não autorizado" }, 401);
  }
  const db = adminClient();
  const { data: due, error } = await db.rpc("due_daily_suggestions", { p_window: "15 minutes", p_limit: 500 });
  if (error) return json({ error: error.message }, 500);

  let sent = 0, skipped = 0;
  for (const u of due ?? []) {
    const { data: picks } = await db.rpc("suggest_recipe", {
      p_meal: u.meal, p_region: u.region_id, p_exclude: u.recent ?? [], p_dietary: u.dietary_tags,
    });
    const r = picks?.[0];
    if (!r) { skipped++; continue; }

    // Registar primeiro: a chave (user_id, sent_on) impede envios duplicados se duas execuções se cruzarem
    const { error: logErr } = await db.from("daily_suggestion_log")
      .insert({ user_id: u.user_id, sent_on: u.local_day, recipe_id: r.id });
    if (logErr) { skipped++; continue; }

    const tempo = fmtMinutes(r.total_minutes);
    await db.from("notifications").insert({
      user_id: u.user_id,
      type: "daily_suggestion",
      title: `Sugestão do dia: ${r.title.charAt(0).toLowerCase()}${r.title.slice(1)}`,
      body: [r.summary, tempo && `Pronto em cerca de ${tempo}.`].filter(Boolean).join(" "),
      data: { route: `kitanda://recipe/${r.slug}`, recipeId: r.id },
    });
    sent++;
  }
  return json({ due: due?.length ?? 0, sent, skipped });
});
