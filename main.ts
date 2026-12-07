// The Lighthouse Keeper's Last Lamp — hand-in program (Node 22, standard
// library only). The game itself is the static site under game/; this
// program copies game/ and screenshots/ from beside itself into the output
// directory and writes dossier.json there with the vendored make.fun
// library, exactly as the competition's gate will rebuild it.
//
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// The program writes only under that output directory, never into the
// repository, and two runs write identical bytes.

import { cpSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier, DossierError, type DossierCaps } from "./vendor/makefun-game.ts";

const repoDir = fileURLToPath(new URL(".", import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

// The gate's own caps: dossier text budget, screenshot count/size, and the
// game/ file, byte and path limits the scorer enforces.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function copyTree(from: string, to: string): void {
  mkdirSync(to, { recursive: true });
  cpSync(from, to, { recursive: true });
}

function handIn(): void {
  mkdirSync(outputDir, { recursive: true });
  copyTree(join(repoDir, "game"), join(outputDir, "game"));
  const shotsFrom = join(repoDir, "screenshots");
  if (existsSync(shotsFrom)) {
    copyTree(shotsFrom, join(outputDir, "screenshots"));
  } else {
    mkdirSync(join(outputDir, "screenshots"), { recursive: true });
  }

  try {
    writeFileSync(join(outputDir, "dossier.json"), buildDossier(outputDir, caps));
  } catch (err) {
    if (err instanceof DossierError) {
      // The grader hides run output, so say plainly what refused and fail.
      console.error(`dossier refused: ${err.message}`);
      process.exitCode = 1;
      return;
    }
    throw err;
  }
  console.log(`handed in: game/, screenshots/ and dossier.json are in ${outputDir}`);
}

handIn();
