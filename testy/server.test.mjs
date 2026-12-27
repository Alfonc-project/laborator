// Integrační testy lokálního HTTP serveru plátna (L1 Krok A4).
import { test } from "node:test";
import assert from "node:assert/strict";
import { vytvorServer } from "../platno/server.mjs";

async function spustTestServer() {
  const server = vytvorServer();
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const addr = server.address();
  const baseUrl = `http://127.0.0.1:${addr.port}`;
  return { server, baseUrl };
}

test("server plátna servíruje web, sdílené jadro.mjs, všechny 3 ukázky i validaci graph v1", async () => {
  const { server, baseUrl } = await spustTestServer();
  try {
    // 1. Statické soubory včetně sdíleného jádra
    for (const [cesta, cekane] of [
      ["/", "graph-canvas"],
      ["/", "edge-min-dist"],
      ["/", "edge-max-dist"],
      ["/", "in-search"],
      ["/", "lbl-eko-all"],
      ["/style.css", "--accent"],
      ["/app.js", "vytvorStav"],
      ["/jadro.mjs", "export function vytvorStav"],
    ]) {
      const r = await fetch(`${baseUrl}${cesta}`);
      assert.equal(r.status, 200, `GET ${cesta} musí vrátit 200`);
      const text = await r.text();
      assert.ok(text.includes(cekane), `${cesta} má obsahovat ${cekane}`);
      if (cesta === "/" && cekane === "graph-canvas") {
        assert.ok(
          text.indexOf('id="status-banner"') < text.indexOf("<aside"),
          "status-banner má být mimo sbalitelný sidebar (viditelný na mobilu)",
        );
      }
    }

    // 2. Katalog a jednotlivé ukázky
    const rList = await fetch(`${baseUrl}/api/examples`);
    assert.equal(rList.status, 200);
    const { examples } = await rList.json();
    assert.equal(examples.length, 3);

    for (const key of ["ekosystem", "laborator", "adel"]) {
      const r = await fetch(`${baseUrl}/api/examples/${key}`);
      assert.equal(r.status, 200);
      const g = await r.json();
      assert.equal(g.type, "graph");
      assert.equal(g.schema_version, 1);

      // Ověřit přes vlastní /api/validate
      const rv = await fetch(`${baseUrl}/api/validate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(g),
      });
      assert.equal(rv.status, 200, `validace ${key} má projít`);
      const check = await rv.json();
      assert.equal(check.ok, true);
    }

    // 3. Neseskupený ekosystém (všech 58 vazeb)
    const rFull = await fetch(`${baseUrl}/api/examples/ekosystem?grouped=0`);
    assert.equal(rFull.status, 200);
    const full = await rFull.json();
    assert.ok(full.edges.length >= 50);

    // 4. Neznámá ukázka -> 404, neplatný graf -> 400
    const r404 = await fetch(`${baseUrl}/api/examples/neexistuje`);
    assert.equal(r404.status, 404);

    const rBad = await fetch(`${baseUrl}/api/validate`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type: "graph", schema_version: 1, id: "x", title: "X", layout: { mode: "spatne" }, nodes: [], edges: [] }),
    });
    assert.equal(rBad.status, 400);
    const bad = await rBad.json();
    assert.equal(bad.ok, false);
    assert.ok(bad.errors.length > 0);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});
