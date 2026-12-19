// A app chama esta função logo depois de entrar com a Apple, com o authorizationCode.
// Guarda o refresh_token da Apple em private.apple_credentials para o poder revogar
// quando a pessoa apagar a conta (exigência da App Store).
// Precisa do JWT da pessoa (verify_jwt = true, o valor por defeito).

import { adminClient, json, userClient } from "../_shared/admin.ts";
import { appleConfigured, exchangeCode } from "../_shared/apple.ts";

Deno.serve(async (req) => {
  if (req.method !== "POST") return json({ error: "método" }, 405);
  if (!appleConfigured()) return json({ error: "Apple não configurada" }, 500);

  const { data: { user }, error } = await userClient(req).auth.getUser();
  if (error || !user) return json({ error: "sessão inválida" }, 401);
  if (!user.identities?.some((i) => i.provider === "apple")) return json({ error: "conta sem identidade Apple" }, 400);

  const { authorizationCode } = await req.json().catch(() => ({}));
  if (typeof authorizationCode !== "string" || authorizationCode.length < 10) return json({ error: "código em falta" }, 400);

  try {
    const refreshToken = await exchangeCode(authorizationCode);
    const { error: dbErr } = await adminClient().rpc("store_apple_credential", { p_user_id: user.id, p_refresh_token: refreshToken });
    if (dbErr) throw dbErr;
    return json({ ok: true });
  } catch (e) {
    console.error(e);
    return json({ error: "não foi possível guardar a credencial Apple" }, 502);
  }
});
