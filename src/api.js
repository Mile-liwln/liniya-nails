export async function request(path, method = 'GET', data) {
  const response = await fetch('/api' + path, {
    method,
    headers: data ? { 'Content-Type': 'application/json' } : undefined,
    body: data ? JSON.stringify(data) : undefined,
  })
  const type = response.headers.get('content-type') || ''
  const result = type.includes('application/json') ? await response.json() : null
  if (!response.ok) throw new Error(result?.error || `Ошибка запроса (${response.status}).`)
  return result
}

