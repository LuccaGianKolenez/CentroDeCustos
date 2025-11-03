import request from "supertest";
import app from "../src/app.js";

async function login() {
  const r = await request(app).post("/api/auth/login").send({ email: "admin@local", password: "admin123" });
  expect(r.status).toBe(200);
  return r.body.token as string;
}

test("login admin retorna token", async () => {
  const token = await login();
  expect(typeof token).toBe("string");
});

test("rota protegida exige bearer", async () => {
  const r = await request(app).get("/api/centers");
  expect([401,403]).toContain(r.status);
});
