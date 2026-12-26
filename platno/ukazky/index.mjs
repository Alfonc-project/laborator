// Registr vestavěných ukázkových grafů pro plátno (Ekosystém, Laboratoř, Adel 4X).
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { prevedVztahyNaGraf } from "../adaptery/vztahy_ekosystemu.mjs";

export function nactiUkazky(rootDir = process.cwd()) {
  const vztahyRaw = JSON.parse(
    readFileSync(join(rootDir, "docs/ekosystem/data/vztahy.json"), "utf8"),
  );
  const ekosystem = prevedVztahyNaGraf(vztahyRaw, { seskupitPary: true });
  const laborator = JSON.parse(
    readFileSync(join(rootDir, "platno/ukazky/laborator_prompty.json"), "utf8"),
  );
  const adel = JSON.parse(
    readFileSync(join(rootDir, "platno/ukazky/adel_vztahy.json"), "utf8"),
  );

  const mapa = new Map([
    ["ekosystem", ekosystem],
    ["laborator", laborator],
    ["adel", adel],
  ]);

  return {
    seznam: [...mapa.entries()].map(([klic, g]) => ({
      key: klic,
      id: g.id,
      title: g.title,
      source_project: g.source_project ?? null,
      nodes: g.nodes.length,
      edges: g.edges.length,
    })),
    dej(klic) {
      const g = mapa.get(klic);
      return g ? structuredClone(g) : null;
    },
    vsechny() {
      return [...mapa.entries()].map(([key, graph]) => ({ key, graph: structuredClone(graph) }));
    },
  };
}
