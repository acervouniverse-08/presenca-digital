import {
  readFile,
  writeFile,
  mkdir,
  copyFile,
  cp,
  access
} from "node:fs/promises";

import { fileURLToPath } from "node:url";
import { join } from "node:path";

import {
  renderLandingPage
} from "../src/core/render.js";

const root = fileURLToPath(
  new URL("..", import.meta.url)
);

const output = join(root, "dist");

async function buildDemo() {
  console.log("Presença Digital | Gerando demonstração");

  const clientPath = join(
    root,
    "src",
    "clients",
    "isabela-demo.json"
  );

  const raw = await readFile(
    clientPath,
    "utf8"
  );

  const client = JSON.parse(raw);

  const html = renderLandingPage(client, {
    preview: true
  });

  await mkdir(output, {
    recursive: true
  });

  await mkdir(join(output, "styles"), {
    recursive: true
  });

  await writeFile(
    join(output, "index.html"),
    html,
    "utf8"
  );

  await copyFile(
    join(root, "public", "styles", "landing.css"),
    join(output, "styles", "landing.css")
  );

  const imagesSource = join(
    root,
    "public",
    "images"
  );

  let imagesExist = true;

  try {
    await access(imagesSource);
  } catch (error) {
    if (error.code !== "ENOENT") {
      throw error;
    }

    imagesExist = false;
  }

  if (imagesExist) {
    await cp(
      imagesSource,
      join(output, "images"),
      { recursive: true }
    );
  }

  console.log("Demonstração gerada com sucesso.");
  console.log("Cliente: " + client.professional.name);
  console.log("Modo: Prévia demonstrativa");
  console.log("Indexação: Desativada");
  console.log("Agendamento: Desativado");
  console.log("Arquivo: dist/index.html");
}

buildDemo().catch(error => {
  console.error(
    "Erro ao gerar demonstração:",
    error.message
  );

  process.exitCode = 1;
});
