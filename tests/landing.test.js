import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

import {
  validateClient,
  validatePublication
} from "../src/core/validation.js";

import {
  renderLandingPage
} from "../src/core/render.js";

const demo = JSON.parse(
  readFileSync(
    new URL(
      "../src/clients/isabela-demo.json",
      import.meta.url
    ),
    "utf8"
  )
);

test("Identifica cadastro inválido", () => {
  const result = validateClient(null);

  assert.equal(result.valid, false);
});

test("Identifica informações pendentes", () => {
  const result = validateClient(demo);

  assert.equal(result.valid, false);
  assert.ok(result.errors.length > 0);
});

test("Bloqueia publicação sem autorização", () => {
  const result = validatePublication(demo);

  assert.equal(result.publicationAllowed, false);
});

test("Gera landing page demonstrativa", () => {
  const html = renderLandingPage(demo, {
    preview: true
  });

  assert.ok(html.includes("<!DOCTYPE html>"));
  assert.ok(html.includes("Isabela"));
  assert.ok(html.includes("Prévia demonstrativa"));
});

test("Desativa indexação da demonstração", () => {
  const html = renderLandingPage(demo, {
    preview: true
  });

  assert.ok(html.includes("noindex, nofollow"));
});

test("Desativa agendamento na demonstração", () => {
  const html = renderLandingPage(demo, {
    preview: true
  });

  assert.ok(html.includes("disabled"));
  assert.ok(!html.includes("https://wa.me/"));
});

test("Impede geração pública não autorizada", () => {
  assert.throws(() => {
    renderLandingPage(demo, {
      preview: false
    });
  });
});

test("Aplica identidade visual personalizada", () => {
  const html = renderLandingPage(demo);

  const colors = demo.identity.colors;

  const properties = [
    "primary",
    "secondary",
    "accent",
    "background",
    "surface",
    "text"
  ];

  for (const property of properties) {
    const color = colors[property];

    assert.match(color, /^#[0-9A-Fa-f]{6}$/);

    assert.match(
      html,
      new RegExp(
        `--${property}\\s*:\\s*${color}\\s*;`,
        "i"
      )
    );
  }
});

test("Permite diferentes paletas por profissional", () => {
  const client = structuredClone(demo);

  client.identity.colors.primary = "#526A50";
  client.identity.colors.accent = "#B88CA4";
  client.identity.colors.background = "#FAF3F0";

  const html = renderLandingPage(client);

  assert.match(
    html,
    /--primary\s*:\s*#526A50\s*;/i
  );

  assert.match(
    html,
    /--accent\s*:\s*#B88CA4\s*;/i
  );

  assert.match(
    html,
    /--background\s*:\s*#FAF3F0\s*;/i
  );
});

test("Protege textos contra inserção de HTML", () => {
  const client = structuredClone(demo);

  client.professional.name =
    "<script>alert('teste')</script>";

  const html = renderLandingPage(client);

  assert.ok(!html.includes("<script>"));
  assert.ok(html.includes("&lt;script&gt;"));
});
