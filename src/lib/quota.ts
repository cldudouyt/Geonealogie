// Do not fall back on permissions errors, network errors or malformed data.
export function databaseOverQuota(error: unknown) {
  return error instanceof Error && /HTTP status 402|exceeded the quota/i.test(error.message);
}
