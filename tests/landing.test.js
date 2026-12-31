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

  assert.ok(html.includes("#101B2A"));
  assert.ok(html.includes("#C6A575"));
});

test("Protege textos contra inserção de HTML", () => {
  const client = structuredClone(demo);

  client.professional.name =
    "<script>alert('teste')</script>";

  const html = renderLandingPage(client);

  assert.ok(!html.includes("<script>"));
  assert.ok(html.includes("&lt;script&gt;"));
});
