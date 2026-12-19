// Sign in with Apple: client_secret (JWT ES256), troca de código e revogação.
// Segredos: APPLE_TEAM_ID, APPLE_KEY_ID, APPLE_CLIENT_ID (bundle id da app), APPLE_PRIVATE_KEY (conteúdo do .p8)
// Implementação de referência: rever contra a documentação da Apple.

function b64url(input: ArrayBuffer | string): string {
  const bytes = typeof input === "string" ? new TextEncoder().encode(input) : new Uint8Array(input);
  let s = "";
  for (const b of bytes) s += String.fromCharCode(b);
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function pemToDer(pem: string): ArrayBuffer {
  const body = pem.replace(/-----[^-]+-----/g, "").replace(/\s+/g, "");
  const bin = atob(body);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out.buffer;
}

export function appleConfigured(): boolean {
  return ["APPLE_TEAM_ID", "APPLE_KEY_ID", "APPLE_CLIENT_ID", "APPLE_PRIVATE_KEY"].every((k) => !!Deno.env.get(k));
}

async function clientSecret(): Promise<string> {
  const now = Math.floor(Date.now() / 1000);
  const header = b64url(JSON.stringify({ alg: "ES256", kid: Deno.env.get("APPLE_KEY_ID") }));
  const claims = b64url(JSON.stringify({
    iss: Deno.env.get("APPLE_TEAM_ID"),
    iat: now,
    exp: now + 300,
    aud: "https://appleid.apple.com",
    sub: Deno.env.get("APPLE_CLIENT_ID"),
  }));
  const key = await crypto.subtle.importKey(
    "pkcs8", pemToDer(Deno.env.get("APPLE_PRIVATE_KEY")!), { name: "ECDSA", namedCurve: "P-256" }, false, ["sign"],
  );
  // O WebCrypto devolve a assinatura em formato r||s, que é o que o JWS ES256 espera
  const sig = await crypto.subtle.sign({ name: "ECDSA", hash: "SHA-256" }, key, new TextEncoder().encode(`${header}.${claims}`));
  return `${header}.${claims}.${b64url(sig)}`;
}

export async function exchangeCode(code: string): Promise<string> {
  const res = await fetch("https://appleid.apple.com/auth/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: Deno.env.get("APPLE_CLIENT_ID")!,
      client_secret: await clientSecret(),
      code,
      grant_type: "authorization_code",
    }),
  });
  if (!res.ok) throw new Error(`Apple /auth/token: ${res.status} ${await res.text()}`);
  const json = await res.json();
  if (!json.refresh_token) throw new Error("A Apple não devolveu refresh_token");
  return json.refresh_token;
}

export async function revoke(refreshToken: string): Promise<void> {
  const res = await fetch("https://appleid.apple.com/auth/revoke", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: Deno.env.get("APPLE_CLIENT_ID")!,
      client_secret: await clientSecret(),
      token: refreshToken,
      token_type_hint: "refresh_token",
    }),
  });
  if (!res.ok) throw new Error(`Apple /auth/revoke: ${res.status} ${await res.text()}`);
}
