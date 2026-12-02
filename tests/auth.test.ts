import { MongoMemoryServer } from "mongodb-memory-server";
import mongoose from "mongoose";
import request from "supertest";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { createApp } from "../src/app";

describe("autenticação", () => {
  let mongo: MongoMemoryServer;
  beforeAll(async () => { mongo = await MongoMemoryServer.create(); await mongoose.connect(mongo.getUri()); });
  afterAll(async () => { await mongoose.disconnect(); await mongo.stop(); });
  beforeEach(async () => { await mongoose.connection.db?.dropDatabase(); });

  it("cadastra e autentica um usuário", async () => {
    const app = createApp();
    const created = await request(app).post("/api/auth/register").send({ email: "founder@matchup.com", password: "senha123" });
    expect(created.status).toBe(201); expect(created.body.token).toBeTruthy();
    const login = await request(app).post("/api/auth/login").send({ email: "founder@matchup.com", password: "senha123" });
    expect(login.status).toBe(200); expect(login.body.user.email).toBe("founder@matchup.com");
  });

  it("protege rotas sem token", async () => {
    const response = await request(createApp()).get("/api/auth/me");
    expect(response.status).toBe(401);
  });

  it("rejeita credenciais incorretas", async () => {
    const app = createApp(); await request(app).post("/api/auth/register").send({ email: "user@matchup.com", password: "senha123" });
    const response = await request(app).post("/api/auth/login").send({ email: "user@matchup.com", password: "errada123" });
    expect(response.status).toBe(401);
  });
});
