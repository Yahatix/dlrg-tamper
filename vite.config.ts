import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "vite";
import { svelte } from "@sveltejs/vite-plugin-svelte";
import monkey from "vite-plugin-monkey";
import pkg from "./package.json" with { type: 'json'};

// https://vitejs.dev/config/
export default defineConfig({
    plugins: [
        tailwindcss(),
        svelte(),
        monkey({
            entry: "src/main.ts",
            userscript: {
                version: pkg.version,
                icon: "https://vitejs.dev/logo.svg",
                namespace: "npm/vite-plugin-monkey",
                match: ["https://dlrg.net/*"]
            }
        })
    ],
    build: { sourcemap: true }
});
