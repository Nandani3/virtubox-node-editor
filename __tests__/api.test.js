const request = require("supertest");
const { createApp } = require("../src/app");
const { createDatastores } = require("../src/storage/datastores");

function createTestApp() {
  const datastores = createDatastores({ inMemory: true, dataDir: "" });
  const jwtSecret = "test-secret";
  const app = createApp({ datastores, jwtSecret });
  return { app };
}

async function signupAndLogin(app) {
  const signupRes = await request(app)
    .post("/auth/signup")
    .send({ email: "user@example.com", password: "password123" });

  return { token: signupRes.body.token, user: signupRes.body.user };
}

test("signup, login, and CRUD items", async () => {
  const { app } = createTestApp();

  const signupRes = await request(app)
    .post("/auth/signup")
    .send({ email: "user@example.com", password: "password123" });

  expect(signupRes.status).toBe(201);
  expect(signupRes.body.token).toBeTruthy();

  const loginRes = await request(app)
    .post("/auth/login")
    .send({ email: "user@example.com", password: "password123" });

  expect(loginRes.status).toBe(200);
  expect(loginRes.body.token).toBeTruthy();

  const token = loginRes.body.token;

  const createRes = await request(app)
    .post("/items")
    .set("Authorization", `Bearer ${token}`)
    .send({ title: "First", content: "Hello" });

  expect(createRes.status).toBe(201);
  expect(createRes.body.item.title).toBe("First");

  const itemId = createRes.body.item.id;

  const listRes = await request(app)
    .get("/items")
    .set("Authorization", `Bearer ${token}`);

  expect(listRes.status).toBe(200);
  expect(listRes.body.items.length).toBe(1);

  const updateRes = await request(app)
    .put(`/items/${itemId}`)
    .set("Authorization", `Bearer ${token}`)
    .send({ title: "Updated", content: "World" });

  expect(updateRes.status).toBe(200);
  expect(updateRes.body.item.title).toBe("Updated");

  const deleteRes = await request(app)
    .delete(`/items/${itemId}`)
    .set("Authorization", `Bearer ${token}`);

  expect(deleteRes.status).toBe(204);

  const listRes2 = await request(app)
    .get("/items")
    .set("Authorization", `Bearer ${token}`);

  expect(listRes2.status).toBe(200);
  expect(listRes2.body.items.length).toBe(0);
});

test("cannot access items without token", async () => {
  const { app } = createTestApp();

  const res = await request(app).get("/items");
  expect(res.status).toBe(401);
});

test("signup rejects invalid email and short password", async () => {
  const { app } = createTestApp();

  const badEmail = await request(app)
    .post("/auth/signup")
    .send({ email: "not-an-email", password: "password123" });
  expect(badEmail.status).toBe(400);

  const shortPassword = await request(app)
    .post("/auth/signup")
    .send({ email: "user2@example.com", password: "short" });
  expect(shortPassword.status).toBe(400);
});

