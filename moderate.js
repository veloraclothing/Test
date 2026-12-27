const json = (data, status = 200) => new Response(JSON.stringify(data), {
  status,
  headers: {
    "content-type": "application/json; charset=utf-8",
    "cache-control": "no-store, max-age=0",
    "x-content-type-options": "nosniff"
  }
});

function isSameOrigin(request) {
  const origin = request.headers.get("Origin");
  if (!origin) return true;
  try {
    return new URL(origin).origin === new URL(request.url).origin;
  } catch {
    return false;
  }
}

function constantTimeEqual(first, second) {
  const a = new TextEncoder().encode(String(first));
  const b = new TextEncoder().encode(String(second));
  let difference = a.length ^ b.length;
  const length = Math.max(a.length, b.length);
  for (let index = 0; index < length; index += 1) {
    difference |= (a[index] || 0) ^ (b[index] || 0);
  }
  return difference === 0;
}

function isAuthorised(request, env) {
  const secret = env.REVIEW_ADMIN_TOKEN;
  const header = request.headers.get("authorization") || "";
  if (!secret || !header.startsWith("Bearer ")) return false;
  return constantTimeEqual(header.slice(7), secret);
}

export async function onRequestGet({ request, env }) {
  if (!isSameOrigin(request)) return json({ error: "This request is not allowed." }, 403);
  if (!isAuthorised(request, env)) return json({ error: "Unauthorised. Check your admin token." }, 401);
  if (!env.VELORA_DB) return json({ error: "The review database is not configured." }, 503);

  try {
    const { results } = await env.VELORA_DB.prepare(
      `SELECT id, name, rating, review, created_at, product_name
       FROM reviews
       WHERE status = 'pending'
       ORDER BY created_at ASC
       LIMIT 100`
    ).all();
    return json({ reviews: results || [] });
  } catch {
    return json({ error: "Unable to load pending reviews." }, 500);
  }
}

export async function onRequestPost({ request, env }) {
  if (!isSameOrigin(request)) return json({ error: "This request is not allowed." }, 403);
  if (!isAuthorised(request, env)) return json({ error: "Unauthorised. Check your admin token." }, 401);
  if (!env.VELORA_DB) return json({ error: "The review database is not configured." }, 503);

  let body;
  try {
    body = await request.json();
  } catch {
    return json({ error: "Invalid moderation request." }, 400);
  }

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return json({ error: "Invalid moderation request." }, 400);
  }

  const id = String(body.id || "").trim();
  const action = String(body.action || "");
  if (!id || id.length > 100 || !["approve", "reject"].includes(action)) {
    return json({ error: "Invalid moderation request." }, 400);
  }

  try {
    const status = action === "approve" ? "approved" : "rejected";
    const result = await env.VELORA_DB.prepare(
      "UPDATE reviews SET status = ? WHERE id = ? AND status = 'pending'"
    ).bind(status, id).run();
    if (!result.meta || result.meta.changes === 0) {
      return json({ error: "That review was not found or has already been moderated." }, 404);
    }
    return json({ success: true, status });
  } catch {
    return json({ error: "Unable to update that review." }, 500);
  }
}
