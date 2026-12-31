import { validatePublication } from "./validation.js";

function escapeHTML(value = "") {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function safeColor(value, fallback) {
  return /^#[0-9A-Fa-f]{6}$/.test(value || "")
    ? value
    : fallback;
}

function safeImage(value) {
  const path = String(value || "");

  return /^\/images\/[a-zA-Z0-9/_-]+\.(webp|png|jpg|jpeg)$/i
    .test(path)
    ? path
    : "";
}

function renderImage(path, alt, className = "") {
  const image = safeImage(path);

  if (!image) return "";

  return `
    <img
      src="${escapeHTML(image)}"
      alt="${escapeHTML(alt)}"
      class="${escapeHTML(className)}"
    >
  `;
}

export function renderLandingPage(
  client,
  { preview = true } = {}
) {
  if (!preview) {
    const validation = validatePublication(client);

    if (!validation.publicationAllowed) {
      throw new Error(validation.errors.join(" "));
    }
  }

  const professional = client.professional || {};
  const contact = client.contact || {};
  const identity = client.identity || {};
  const colors = identity.colors || {};
  const images = client.images || {};
  const seo = client.seo || {};

  const name = professional.name || "Nome profissional";

  const whatsapp = String(
    contact.whatsapp || ""
  ).replace(/\D/g, "");

  const message = encodeURIComponent(
    contact.whatsappMessage ||
      "Olá! Gostaria de informações sobre seus atendimentos."
  );

  const validWhatsapp = /^55[1-9]\d{9,10}$/.test(whatsapp);

  const bookingButton = validWhatsapp && !preview
    ? `
      <a class="booking-button"
         href="https://wa.me/${whatsapp}?text=${message}"
         target="_blank"
         rel="noopener noreferrer">
        Agendar pelo WhatsApp
      </a>
    `
    : `
      <button class="booking-button" disabled>
        Agendar pelo WhatsApp
      </button>
    `;

  const services = (
    Array.isArray(professional.services)
      ? professional.services
      : []
  ).map(service => `
    <article class="service-card">
      <h3>${escapeHTML(
        typeof service === "string"
          ? service
          : service.name
      )}</h3>
      <p>${escapeHTML(service.description || "")}</p>
    </article>
  `).join("");

  const differentials = (
    Array.isArray(professional.differentials)
      ? professional.differentials
      : []
  ).map(item => `
    <li>${escapeHTML(item)}</li>
  `).join("");

  const location = [
    ...(contact.neighborhoods || []),
    contact.city,
    contact.state
  ].filter(Boolean).join(" · ");

  const experience =
    Number.isInteger(professional.experienceYears) &&
    professional.experienceYears > 0
      ? `
        <div class="experience">
          <strong>${professional.experienceYears} anos</strong>
          <span>de experiência profissional</span>
        </div>
      `
      : "";

  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">

  <meta name="viewport"
        content="width=device-width, initial-scale=1">

  <title>${escapeHTML(seo.title || name)}</title>

  <meta name="description"
        content="${escapeHTML(seo.description || "")}">

  <meta name="robots"
        content="${
          preview || !seo.indexable
            ? "noindex, nofollow"
            : "index, follow"
        }">

  <link rel="stylesheet" href="/styles/landing.css">

  <style>
    :root {
      --primary: ${safeColor(colors.primary, "#355965")};
      --secondary: ${safeColor(colors.secondary, "#A7CCC7")};
      --accent: ${safeColor(colors.accent, "#929B80")};
      --background: ${safeColor(colors.background, "#F7F4EC")};
      --surface: ${safeColor(colors.surface, "#E8DECE")};
      --text: ${safeColor(colors.text, "#303A38")};
    }
  </style>
</head>

<body>

  ${preview ? `
    <div class="preview-notice">
      Prévia demonstrativa
    </div>
  ` : ""}

  <header class="brand-header">
    <h1>${escapeHTML(name)}</h1>
    <span>${escapeHTML(professional.title)}</span>
  </header>

  <main>

    <section class="hero">

      ${renderImage(images.hero, name, "hero-image")}

      <div class="hero-content">

        <span class="location">
          ${escapeHTML(contact.city)}
        </span>

        <h2>${escapeHTML(professional.headline)}</h2>

        ${bookingButton}

      </div>
    </section>

    ${experience}

    <section class="presentation">

      ${renderImage(
        images.presentation,
        name,
        "presentation-image"
      )}

      <div>
        <h2>Conheça ${escapeHTML(name)}</h2>

        <p>
          ${escapeHTML(professional.presentation)}
        </p>
      </div>

    </section>

    ${differentials ? `
      <section class="differentials">
        <h2>Diferenciais</h2>
        <ul>${differentials}</ul>
      </section>
    ` : ""}

    <section class="services">

      <h2>Experiências terapêuticas</h2>

      <div class="services-grid">
        ${services}
      </div>

    </section>

    <section class="information">

      <h2>Informações de atendimento</h2>

      <dl>

        <dt>Localização</dt>
        <dd>${escapeHTML(location)}</dd>

        <dt>Horários</dt>
        <dd>${escapeHTML(contact.openingHours)}</dd>

        ${contact.appointmentRequired ? `
          <dt>Agendamento</dt>
          <dd>Atendimento com hora marcada.</dd>
        ` : ""}

      </dl>

      ${bookingButton}

    </section>

  </main>

  <footer>
    <strong>${escapeHTML(name)}</strong>
    <p>${escapeHTML(professional.title)}</p>
    <p>${escapeHTML(contact.city)}</p>
  </footer>

</body>
</html>`;
}
