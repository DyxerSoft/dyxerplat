export async function submitPublicLead({ endpoint, body, fetchImpl = fetch, onConfirmed }) {
  const response = await fetchImpl(endpoint, {
    method: 'POST',
    headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const payload = await response.json().catch(() => null);
  if (!response.ok || !payload?.success) {
    throw new Error(payload?.message || 'No se pudo guardar el lead');
  }
  onConfirmed?.();
  return payload;
}
