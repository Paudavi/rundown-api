import { defineConfig } from "@playwright/test";

export default defineConfig({
    testDir: "e2e",
    use: {
        baseURL:"http://localhost:3000",
    },
    webServer: {
        command: "npm start",
        url: "http://localhost:3000/stories",
        reuseExistingServer: !process.env.CI,
    },
});