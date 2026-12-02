import mongoose from "mongoose";
import { createApp } from "./app";
import { connectDatabase } from "./config/database";
import { env } from "./config/env";

async function start() {
  await connectDatabase(env.mongoUri);
  const app = createApp(); app.listen(env.port, () => console.log(`Match Up API em http://localhost:${env.port}`));
}
start().catch(error => { console.error("Falha ao iniciar:", error); void mongoose.disconnect(); process.exit(1); });
