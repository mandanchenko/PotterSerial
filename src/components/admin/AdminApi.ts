export async function adminFetch<T>(
  url: string,
  token: string,
  options: RequestInit = {}
): Promise<T> {
  const headers = new Headers(options.headers || {});
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }
  if (options.body && !(options.body instanceof FormData) && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  const res = await fetch(url, {
    ...options,
    headers,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error((data as { error?: string }).error || `Request failed (${res.status})`);
  }
  return data as T;
}

export async function adminUploadFile(
  endpoint: '/api/admin/upload' | '/api/admin/upload-video',
  token: string,
  file: File
): Promise<{ url: string }> {
  const form = new FormData();
  form.append('file', file);
  return adminFetch<{ url: string }>(endpoint, token, {
    method: 'POST',
    body: form,
  });
}
