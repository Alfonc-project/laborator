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
      ["/", "btn-run-start"],
      ["/", "gate-bar"],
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

test("server plátna spouští prompt-graf offline (POST /api/run) a umí schválit i zamítnout human_gate (/api/run/resume)", async () => {
  const { server, baseUrl } = await spustTestServer();
  try {
    const rGraf = await fetch(`${baseUrl}/api/examples/laborator`);
    assert.equal(rGraf.status, 200);
    const graf = await rGraf.json();

    // 1. Spuštění se zastaví na lidské bráně zastav-adam
    const rRun = await fetch(`${baseUrl}/api/run`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ graph: graf }),
    });
    assert.equal(rRun.status, 200);
    const runData = await rRun.json();
    assert.equal(runData.ok, true);
    assert.equal(runData.run.status, "waiting_human");
    assert.deepEqual(runData.run.waiting_nodes, ["zastav-adam"]);
    assert.equal(runData.run.usage.length, 2);
    assert.ok(runData.run.summary.total_tokens > 0);
    assert.equal(runData.run.nodes["slouceni"].status, "done");
    assert.equal(runData.run.nodes["nalez"].status, "pending");

    // 2. Schválení dokončí běh a zapíše uzel nalez
    const rApprove = await fetch(`${baseUrl}/api/run/resume`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        run_id: runData.run.id,
        node_id: "zastav-adam",
        decision: "approve",
        note: "v pořádku",
      }),
    });
    assert.equal(rApprove.status, 200);
    const approved = await rApprove.json();
    assert.equal(approved.ok, true);
    assert.equal(approved.run.status, "done");
    assert.equal(approved.run.nodes["nalez"].status, "done");

    // 3. Druhý běh a zamítnutí na bráně přeskočí uzel nalez
    const rRun2 = await fetch(`${baseUrl}/api/run`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ graph: graf }),
    });
    const run2 = (await rRun2.json()).run;
    const rReject = await fetch(`${baseUrl}/api/run/resume`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        run_id: run2.id,
        node_id: "zastav-adam",
        decision: "reject",
        note: "přepracovat",
      }),
    });
    assert.equal(rReject.status, 200);
    const rejected = await rReject.json();
    assert.equal(rejected.ok, true);
    assert.equal(rejected.run.status, "rejected");
    assert.equal(rejected.run.nodes["nalez"].status, "skipped");

    // 4. Cyklický graf vrátí 400
    const rCycle = await fetch(`${baseUrl}/api/run`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        graph: {
          type: "graph",
          schema_version: 1,
          id: "cyklus",
          title: "Cyklus",
          layout: { mode: "pinned" },
          nodes: [
            { id: "a", label: "A", kind: "prompt" },
            { id: "b", label: "B", kind: "prompt" },
          ],
          edges: [
            { id: "e1", from: "a", to: "b", directed: true, kind: "flow" },
            { id: "e2", from: "b", to: "a", directed: true, kind: "flow" },
          ],
        },
      }),
    });
    assert.equal(rCycle.status, 400);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});
