// Apagar a conta de quem chama (App Store 5.1.1(v)).
// Precisa do JWT da pessoa (verify_jwt = true).
// 1. revoga o token Apple, se existir  2. anonimiza receitas publicadas
// 3. apaga ficheiros do Storage  4. apaga o utilizador (o resto apaga-se em cascata)

import { adminClient, json, userClient } from "../_shared/admin.ts";
import { appleConfigured, revoke } from "../_shared/apple.ts";

async function removeFolder(db: ReturnType<typeof adminClient>, bucket: string, prefix: string) {
  // Lista e apaga em páginas de 100; desce um nível (avatars/{uid}/…, cook-photos/{uid}/…, recipe-photos/{uid}/{recipe}/…)
  const paths: string[] = [];
  const walk = async (dir: string, depth: number) => {
    for (let offset = 0; ; offset += 100) {
      const { data } = await db.storage.from(bucket).list(dir, { limit: 100, offset });
      if (!data?.length) break;
      for (const f of data) {
        const full = `${dir}/${f.name}`;
        if (f.id === null && depth < 2) await walk(full, depth + 1); // pasta
        else paths.push(full);
      }
      if (data.length < 100) break;
    }
  };
  await walk(prefix, 0);
  for (let i = 0; i < paths.length; i += 100) await db.storage.from(bucket).remove(paths.slice(i, i + 100));
}

Deno.serve(async (req) => {
  if (req.method !== "POST") return json({ error: "método" }, 405);
  const { data: { user }, error } = await userClient(req).auth.getUser();
  if (error || !user) return json({ error: "sessão inválida" }, 401);

  const db = adminClient();
  const uid = user.id;

  // 1. Apple
  const { data: refreshToken } = await db.rpc("get_apple_credential", { p_user_id: uid });
  if (typeof refreshToken === "string" && refreshToken && appleConfigured()) {
    try { await revoke(refreshToken); } catch (e) { console.error("revogação Apple falhou", e); }
  }

  // 2. Receitas publicadas ficam, sem autor; rascunhos e pendentes apagam-se
  await db.from("recipes").update({ author_display: null }).eq("author_id", uid).eq("status", "published");
  await db.from("recipes").delete().eq("author_id", uid).neq("status", "published");

  // 3. Ficheiros
  await removeFolder(db, "avatars", uid);
  await removeFolder(db, "cook-photos", uid);
  // As fotos das receitas publicadas ficam (fazem parte da receita); as dos rascunhos já não têm receita.
  // Se a equipa quiser apagar também estas, mova primeiro as fotos publicadas para uma pasta da equipa.

  // 4. Utilizador (profiles, guardadas, listas, avaliações, tokens, notificações: on delete cascade;
  //    recipes.author_id: on delete set null)
  const { error: delErr } = await db.auth.admin.deleteUser(uid);
  if (delErr) return json({ error: delErr.message }, 500);

  return json({ ok: true });
});
