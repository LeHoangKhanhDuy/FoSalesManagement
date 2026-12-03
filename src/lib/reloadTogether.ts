export async function reloadTogether(...requests: Promise<boolean>[]) {
  const results = await Promise.all(requests)
  return results.every(Boolean)
}
