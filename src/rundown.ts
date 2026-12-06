export type Status = "DRAFT" | 'READY' | "ON_AIR"

export interface Story {
    id: string,
    title: string;
    durationSec: number;
    status: Status;
}

export class RundownError extends Error {
    constructor(message: string, public readonly code: "NOT_FOUND" | "CONFLICT" | "INVALID") {
        super(message);
    }
}

export function totalDuration(stories: Story[]): number {
    return stories.reduce((sum,s) => sum + s.durationSec, 0)
}

export function addStory(stories : Story[], story: Story, slotSec: number): Story[] {
    if (story.durationSec <= 0) throw new RundownError("Duration must be positive", "INVALID");
    if(totalDuration(stories) + story.durationSec > slotSec) throw new RundownError("Rundown exceeds the show slot", "CONFLICT");
    return [...stories, story];
}

export function moveStory(stories: Story[], id: string, newIndex: number): Story[] {
    const from = stories.findIndex((s) => s.id === id);
    if (from === -1) throw new RundownError(`Story ${id} not found`, "NOT_FOUND");
    if (newIndex < 0 || newIndex >= stories.length) throw new RundownError("Index out of range", "INVALID");
    if(stories[from].status === 'ON_AIR') throw new RundownError("Cannot move a story that is ON_AIR", "CONFLICT");
    const copy = [...stories];
    const [story] = copy.splice(from, 1);
    copy.splice(newIndex, 0, story);
    return copy;
}

export function setStatus(stories: Story[], id:string, status:Status): Story[] {
    const story = stories.find((s) => s.id === id);
    if(!story) throw new RundownError(`Story ${id} not found`, "NOT_FOUND");
    if(status === 'ON_AIR' && stories.some((s) => s.status === "ON_AIR" && s.id !== id)) 
        throw new RundownError("Another story is already ON_AIR","CONFLICT");
    return stories.map((s) => (s.id === id ? {...s, status} : s));
}