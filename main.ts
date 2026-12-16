import { mkdirSync, cpSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-game.ts";

// Resolve repo root from import.meta.url
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const outputDir = process.env.OUTPUT_DIR || "/output";

// Create output directory recursively if missing
mkdirSync(outputDir, { recursive: true });

const gameSrc = join(__dirname, "game");
const screenshotsSrc = join(__dirname, "screenshots");

const gameDest = join(outputDir, "game");
const screenshotsDest = join(outputDir, "screenshots");

// Copy game and screenshots assets preserving subdirs in deterministic sorted order
cpSync(gameSrc, gameDest, { recursive: true, force: true });
cpSync(screenshotsSrc, screenshotsDest, { recursive: true, force: true });

const caps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
};

// Build and write dossier.json using vendor helper
const dossierBytes = buildDossier(outputDir, caps);
writeFileSync(join(outputDir, "dossier.json"), dossierBytes);

console.log(`Successfully built dossier and copied assets to ${outputDir}`);
