import test from "node:test";
import assert from "node:assert/strict";
import http from "node:http";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import {
  bezpecnyNazev,
  dosadSablonuPrikazu,
  nactiZaznamy,
  sestavOdkazy,
  spustNahled,
  vyresStatickouCestu,
  zastavNahled,
  zijeProces,
  zjistiAdresy,
} from "../nastroje/nahled.mjs";

const ROOT = resolve(fileURLToPath(new URL("..", import.meta.url)));

test("zjistiAdresy oddělí LAN a Tailscale a ignoruje docker0/loopback", () => {
  const fakeIfaces = {
    lo: [{ address: "127.0.0.1", family: "IPv4", internal: true }],
    docker0: [{ address: "172.17.0.1", family: "IPv4", internal: false }],
    eno1: [{ address: "192.168.0.108", family: "IPv4", internal: false }],
    tailscale0: [
      { address: "100.100.253.67", family: "IPv4", internal: false },
      { address: "fd7a::1", family: "IPv6", internal: false },
    ],
  };

  const a = zjistiAdresy(fakeIfaces);
  assert.equal(a.lan, "192.168.0.108");
  assert.equal(a.tailscale, "100.100.253.67");
  assert.equal(a.local, "127.0.0.1");

  const urlsAll = sestavOdkazy({ scope: "vse", host: "0.0.0.0", port: 4401, path: "mapa/", adresy: a });
  assert.deepEqual(urlsAll, {
    lan: "http://192.168.0.108:4401/mapa/",
    tailscale: "http://100.100.253.67:4401/mapa/",
    local: "http://127.0.0.1:4401/mapa/",
  });

  const urlsTs = sestavOdkazy({ scope: "tailscale", host: a.tailscale, port: 4402, path: "/ukazka.html", adresy: a });
  assert.deepEqual(urlsTs, { tailscale: "http://100.100.253.67:4402/ukazka.html" });
});

test("bezpecnyNazev, vyresStatickouCestu a dosadSablonuPrikazu brání chybám a path traversal", () => {
  assert.equal(bezpecnyNazev("adel-mapa_1"), true);
  assert.equal(bezpecnyNazev("../spatne"), false);
  assert.equal(bezpecnyNazev("VelkePismeno"), false);

  const root = join(ROOT, "platno/mapa");
  assert.equal(vyresStatickouCestu(root, "/ukazka.html"), join(root, "ukazka.html"));
  assert.equal(vyresStatickouCestu(root, "/../server.mjs"), null);
  assert.equal(vyresStatickouCestu(root, "/%2e%2e/server.mjs"), null);
  assert.equal(vyresStatickouCestu(root, "/soubor\0.html"), null);

  assert.equal(
    dosadSablonuPrikazu("dotnet run --urls http://{HOST}:{PORT}", { host: "0.0.0.0", port: 4410 }),
    "dotnet run --urls http://0.0.0.0:4410",
  );
});

test("spustNahled (statická složka) servíruje mapu, chrání cizí náhled a čistě se vypne", async () => {
  const tmpDir = mkdtempSync(join(tmpdir(), "lab-nahled-static-"));
  let zaznam = null;
  try {
    zaznam = await spustNahled({
      nazev: "test-mapa",
      slozka: "platno/mapa",
      cesta: "/ukazka.html",
      jen: "local",
      minut: 5,
      cwd: ROOT,
      projekt: "laborator",
      sessionId: "laborator-test",
      dir: tmpDir,
    });

    assert.equal(zaznam.mode, "static");
    assert.ok(zaznam.port >= 4400 && zaznam.port <= 4499);
    assert.ok(zijeProces(zaznam.pid));

    const rHtml = await fetch(zaznam.urls.local);
    assert.equal(rHtml.status, 200);
    assert.ok((await rHtml.text()).includes('from "./mapa.mjs"'));

    const rJs = await fetch(`http://127.0.0.1:${zaznam.port}/mapa.mjs`);
    assert.equal(rJs.status, 200);
    assert.ok((rJs.headers.get("content-type") || "").includes("javascript"));

    const rPost = await fetch(zaznam.urls.local, { method: "POST" });
    assert.equal(rPost.status, 405);

    const traversalStatus = await new Promise((resolvePromise, reject) => {
      const req = http.request(
        { host: "127.0.0.1", port: zaznam.port, path: "/%2e%2e/server.mjs", method: "GET" },
        (res) => {
          res.resume();
          resolvePromise(res.statusCode);
        },
      );
      req.on("error", reject);
      req.end();
    });
    assert.equal(traversalStatus, 403);

    // Duplicate name without --nahradit is rejected.
    await assert.rejects(
      spustNahled({
        nazev: "test-mapa",
        slozka: "platno/mapa",
        jen: "local",
        cwd: ROOT,
        projekt: "laborator",
        dir: tmpDir,
      }),
      /už běží/,
    );

    // Another project cannot stop our preview without --vynutit.
    await assert.rejects(
      zastavNahled({ nazev: "test-mapa", dir: tmpDir, projekt: "adel-4x", vynutit: false }),
      /patří projektu/,
    );

    const stop = await zastavNahled({ nazev: "test-mapa", dir: tmpDir, projekt: "laborator" });
    assert.equal(stop.stopped, true);
    assert.equal(zijeProces(zaznam.pid), false);
    assert.deepEqual(nactiZaznamy({ dir: tmpDir }), []);
  } finally {
    if (zaznam) {
      await zastavNahled({ nazev: "test-mapa", dir: tmpDir, projekt: "laborator", vynutit: true }).catch(() => {});
    }
    rmSync(tmpDir, { recursive: true, force: true });
  }
});

test("spustNahled (vlastní příkaz) spustí platno/server.mjs na přiděleném portu a čistě ho vypne", async () => {
  const tmpDir = mkdtempSync(join(tmpdir(), "lab-nahled-cmd-"));
  let zaznam = null;
  try {
    zaznam = await spustNahled({
      nazev: "test-platno",
      prikaz: `${JSON.stringify(process.execPath)} platno/server.mjs`,
      cesta: "/mapa/",
      jen: "local",
      minut: 5,
      cwd: ROOT,
      projekt: "laborator",
      sessionId: "laborator-test",
      dir: tmpDir,
    });

    assert.equal(zaznam.mode, "command");
    assert.ok(zijeProces(zaznam.pid));

    const rApi = await fetch(`http://127.0.0.1:${zaznam.port}/api/examples`);
    assert.equal(rApi.status, 200);
    const data = await rApi.json();
    assert.ok(Array.isArray(data.examples) && data.examples.length >= 3);

    const rMapa = await fetch(zaznam.urls.local);
    assert.equal(rMapa.status, 200);

    const stop = await zastavNahled({ nazev: "test-platno", dir: tmpDir, projekt: "laborator" });
    assert.equal(stop.stopped, true);
    assert.equal(zijeProces(zaznam.pid), false);
  } finally {
    if (zaznam) {
      await zastavNahled({ nazev: "test-platno", dir: tmpDir, projekt: "laborator", vynutit: true }).catch(() => {});
    }
    rmSync(tmpDir, { recursive: true, force: true });
  }
});

test("nactiZaznamy uklidí mrtvý nebo expirovaný záznam z registru", () => {
  const tmpDir = mkdtempSync(join(tmpdir(), "lab-nahled-clean-"));
  try {
    writeFileSync(
      join(tmpDir, "mrtvy.json"),
      JSON.stringify({ name: "mrtvy", pid: 99999999, port: 4455, expires_at: "2099-01-01T00:00:00.000Z" }),
      "utf8",
    );
    assert.deepEqual(nactiZaznamy({ dir: tmpDir, uklid: true }), []);
  } finally {
    rmSync(tmpDir, { recursive: true, force: true });
  }
});
