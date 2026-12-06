import { describe, it, expect, beforeEach } from "vitest";
import request from "supertest";
import { createApp } from "../../src/app.js";

let app: ReturnType<typeof createApp>;
beforeEach(() => { app = createApp(); })

describe("POST /stories", () => {
    it("creates a story as DRAFT", async () => {
        const res = await request(app).post('/stories').send({ title: "Opening", durationSec: 60 });
        expect(res.status).toBe(201);
        expect(res.body).toMatchObject({ title: "Opening", status: "DRAFT" });
    });

    it("returns 400 when the body is invalid", async () => {
        const res = await request(app).post('/stories').send({ title: "No duration" });
        expect(res.status).toBe(400);
    })

    it("return 409 when the rundown exceed the slot", async () => {
        await request(app).post("/stories").send({ title: "Long", durationSec: 1790 });
        const res = await request(app).post("/stories").send({ title: "Exceeds duration", durationSec: 60 });
        expect(res.status).toBe(409);
    });
});

describe("PATCH /stories/:id", () => {
    it("reorders the rundown", async () => {
        await request(app).post("/stories").send({ title: "A", durationSec: 60 });
        const b = await request(app).post("/stories").send({ title: "B", durationSec: 60 });
        const res = await request(app).patch(`/stories/${b.body.id}/position`).send({ index: 0 });
        expect(res.body.map((s: { title: string }) => s.title)).toEqual(["B", "A"]);
    });

    it("return 404 for an unknown story", async () => {
        const res = await request(app).patch("/stories/invalid/status").send({ status: "READY" });
        expect(res.status).toBe(404);
    });

    it("returns 409 when moving story that is ON_AIR", async () => {
        const a = await request(app).post("/stories").send({ title: "A", durationSec: 60 });
        await request(app).post("/stories").send({ title: "B", durationSec: 60 });
        await request(app).patch(`/stories/${a.body.id}/status`).send({ status: "ON_AIR" });
        const res = await request(app).patch(`/stories/${a.body.id}/position`).send({ index: 1 });
        expect(res.status).toBe(409);
    });
});