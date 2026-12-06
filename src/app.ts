import express from "express";
import { randomUUID } from "node:crypto";
import path from "node:path";
import { addStory, moveStory, setStatus, RundownError, type Story, type Status } from "./rundown.js";

const SLOT_SEC = 30 * 60;
const STATUSES: Status[] = ["DRAFT", "READY", "ON_AIR"];

export function createApp() {
    const app = express();
    let stories: Story[] = [];

    app.use(express.json());
    app.use(express.static(path.join(import.meta.dirname, "..", "public")));

    app.get("/stories", (_req, res) => {
        res.json(stories);
    });

    app.post("/stories", (req, res) => {
        const { title, durationSec } = req.body ?? {};
        if (typeof title !== "string" || typeof durationSec !== 'number') {
            return res.status(400).json({ error: "title (string) and durationSec (number are required" });
        }
        const story: Story = { id: randomUUID(), title, durationSec, status: "DRAFT" };
        stories = addStory(stories, story, SLOT_SEC);
        res.status(201).json(story);
    })

    app.patch("/stories/:id/position", (req, res) => {
        stories = moveStory(stories, req.params.id, req.body?.index);
        res.json(stories);
    });

    app.patch("/stories/:id/status", (req, res) => {
        const status = req.body?.status;
        if (!STATUSES.includes(status)) return res.status(400).json({ error: "Invalid status" });
        stories = setStatus(stories, req.params.id, status);
        res.json(stories.find((s) => s.id === req.params.id));
    });

    app.use((err: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
        if (err instanceof RundownError) {
            const http = { NOT_FOUND: 404, CONFLICT: 409, INVALID: 400 }[err.code];
            return res.status(http).json({ error: err.message });
        }
        res.status(500).json({ error: "Internal error" });
    });

    return app;
}