function requireEnv(name: string): string {
  const value = process.env[name]?.trim();
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

export const config = {
  port: Number(process.env.PORT) || 3000,
  mis: {
    baseUrl: (process.env.MIS_BASE_URL ?? "https://apps.apimis.co.in").replace(
      /\/$/,
      "",
    ),
    get clientApiKey(): string {
      return requireEnv("MIS_CLIENT_API_KEY");
    },
  },
} as const;
