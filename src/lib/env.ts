import "server-only";

export const isDeployed = () => process.env.APP_ENV === "production" || process.env.APP_ENV === "staging";

/** Read a secret; required (fail closed) when deployed, optional in local dev/test. */
export function serverSecret(name: string, minLength = 16): string | null {
  const v = process.env[name];
  if (v && v.length >= minLength) return v;
  if (isDeployed()) throw new Error(`${name} is required when APP_ENV=${process.env.APP_ENV}.`);
  return null;
}
