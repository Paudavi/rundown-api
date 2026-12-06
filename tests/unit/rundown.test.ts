import { describe, it, expect } from "vitest";
import { addStory, moveStory, setStatus, totalDuration, type Story } from "../../src/rundown.js";


const story = (id: string, over: Partial<Story> = {}) : Story => ({
    id, title: `Story ${id}`, durationSec:60, status: "DRAFT", ...over,
});

describe("rundown rules", () => {
    it("sums the total duration", ()=> {
        expect(totalDuration([story("a"), story("b", {durationSec: 90})])).toBe(150);
    });

    it("rejects a story that exceeds the show slot", () => {
        expect(() => addStory([story("a", {durationSec: 17000})], story("b", {durationSec: 200}), 1800))
            .toThrow('exceeds the show slot');
    });

    it("moves a story to a new position", () => {
        const result = moveStory([story("a"), story("b"), story("c")], "c", 0);
        expect(result.map((s) => s.id)).toEqual(["c", "a", "b"]);
    });

    it("does not move a story that is ON_AIR", () => {
        expect(() => moveStory([story("a", {status: "ON_AIR"}), story("b")], "a", 1))
        .toThrow("ON_AIR")
    });

    it("allows only one story ON_AIR", () => {
        const stories = [story("a", {status: "ON_AIR"}), story("b")];
        expect(() => setStatus(stories, "b","ON_AIR")).toThrow("already ON_AIR");
    });
});

