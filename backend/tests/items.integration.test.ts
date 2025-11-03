import request from "supertest";
import app from "../src/app.js";

async function login() {
  const r = await request(app).post("/api/auth/login").send({ email: "admin@local", password: "admin123" });
  return r.body.token as string;
}

function ymNow() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}`;
}

test("CRUD básico de item e filtro por mês", async () => {
  const token = await login();
  const month = ymNow();

  const create = await request(app)
    .post("/api/items")
    .set("Authorization", `Bearer ${token}`)
    .send({ description: "Teste despesa", value: 10, date: new Date().toISOString(), type: "DESPESA", centerId: 1 });
  expect([200,201]).toContain(create.status);
  const id = (create.body.created?.id) || create.body.id || create.body?.item?.id;

  const list = await request(app)
    .get("/api/items")
    .set("Authorization", `Bearer ${token}`)
    .query({ month });
  expect(list.status).toBe(200);
  expect(Array.isArray(list.body)).toBe(true);

  const upd = await request(app)
    .put(`/api/items/${id}`)
    .set("Authorization", `Bearer ${token}`)
    .send({ description: "Despesa atualizada" });
  expect(upd.status).toBe(200);

  const del = await request(app)
    .delete(`/api/items/${id}`)
    .set("Authorization", `Bearer ${token}`);
  expect([200,204]).toContain(del.status);
});

test("bloqueia despesa futura", async () => {
  const token = await login();
  const tomorrow = new Date(Date.now()+86400000).toISOString();
  const r = await request(app)
    .post("/api/items")
    .set("Authorization", `Bearer ${token}`)
    .send({ description: "Futuro", value: 10, date: tomorrow, type: "DESPESA", centerId: 1 });
  expect(r.status).toBe(400);
});
