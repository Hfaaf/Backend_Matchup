import "dotenv/config";
const nodeEnv = process.env.NODE_ENV ?? "development";
const developmentJwtSecret = "development-only-insecure-secret";
const jwtSecret = process.env.JWT_SECRET || developmentJwtSecret;

if (nodeEnv === "production" && jwtSecret === developmentJwtSecret) {
  throw new Error("JWT_SECRET deve ser definido com um valor forte em produção.");
}

export const env = {
  nodeEnv,
  port: Number(process.env.PORT ?? 4000),
  mongoUri: process.env.MONGODB_URI ?? "mongodb://127.0.0.1:27017/matchup",
  jwtSecret,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN ?? "7d",
  corsOrigin: process.env.CORS_ORIGIN ?? "http://localhost:3000",
  aiApiKey: process.env.GEMINI_API_KEY ?? "",
  aiBaseUrl: process.env.GEMINI_BASE_URL || "https://generativelanguage.googleapis.com/v1beta",
  aiModel: process.env.GEMINI_MODEL ?? "gemini-2.5-flash",
};
