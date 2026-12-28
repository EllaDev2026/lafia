const OFFLINE = 'Le serveur ne répond pas. Vérifiez qu’il est démarré, puis réessayez.';

/** Appelle le serveur LAFIA et renvoie sa réponse, ou une erreur en français. */
export async function apiRequest(path, { json, ...options } = {}) {
  let response;
  try {
    response = await fetch(`/api${path}`, json === undefined ? options : { ...options, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(json) });
  } catch {
    throw new Error(OFFLINE);
  }
  if (response.status === 204) return null;
  const body = await response.json().catch(() => null);
  if (response.ok && body) return body;
  throw Object.assign(new Error(body?.error ?? OFFLINE), { status: body ? response.status : 0 });
}
