import request from "supertest";
import app from "../src/app.js";

test("GET /api/docs.json (swagger) responde 200", async () => {
  const r = await request(app).get("/api/docs.json");
  expect(r.status).toBe(200);
  expect(r.body.openapi).toBe("3.0.0");
});
