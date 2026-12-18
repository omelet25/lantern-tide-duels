// Lantern Tide Duels — submission entry point.
// Copies the static game and its screenshots into the output directory
// (MAKEFUN_OUTPUT_DIR when set, otherwise /output) and writes the
// dossier the judges read, using the kit library vendored beside this file.

import { cpSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-game.ts";

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";

function copyTreeIntoOutput(name: string): void {
  const destination = join(outputDir, name);
  mkdirSync(destination, { recursive: true });
  cpSync(join(repoRoot, name), destination, { recursive: true, force: true });
}

function writeDossier(): void {
  const dossier = buildDossier(outputDir, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    game_max_files: 993,
    game_max_bytes: 50331648,
    game_path_max_bytes: 1000,
  });
  writeFileSync(join(outputDir, "dossier.json"), dossier);
}

function main(): void {
  mkdirSync(outputDir, { recursive: true });
  copyTreeIntoOutput("game");
  copyTreeIntoOutput("screenshots");
  writeDossier();
}

main();
