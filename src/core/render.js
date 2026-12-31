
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

function cssImage(value) {
  const path = safeImage(value);

  return path
    ? `url("${path}")`
    : "none";
}

function renderImage(
  path,
  alt,
  className = "",
  eager = false
) {
  const image = safeImage(path);

  if (!image) return "";

  return `
    <img
      src="${escapeHTML(image)}"
      alt="${escapeHTML(alt)}"
      class="${escapeHTML(className)}"
      loading="${eager ? "eager" : "lazy"}"
      decoding="async"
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

  const name =
    professional.name || "Nome profissional";

  const whatsapp = String(
    contact.whatsapp || ""
  ).replace(/\D/g, "");

  const message = encodeURIComponent(
    contact.whatsappMessage ||
    "Olá! Gostaria de informações sobre seus atendimentos."
  );

  const validWhatsapp =
    /^55[1-9]\d{9,10}$/.test(whatsapp);

  function bookingButton(
    label = "Agendar pelo WhatsApp"
  ) {
    return validWhatsapp && !preview
      ? `
        <a
          class="booking-button"
          href="https://wa.me/${whatsapp}?text=${message}"
          target="_blank"
          rel="noopener noreferrer"
        >
          ${escapeHTML(label)}
        </a>
      `
      : `
        <button
          class="booking-button"
          disabled
        >
          ${escapeHTML(label)}
        </button>
      `;
  }

  const serviceList = Array.isArray(
    professional.services
  )
    ? professional.services
    : [];

  const serviceImages = Array.isArray(
    images.services
  )
    ? images.services
    : [];

  const services = serviceList.map(
    (service, index) => {
      const item = typeof service === "string"
        ? { name: service }
        : service || {};

      const imageEntry = serviceImages[index];

      const imagePath =
        item.image ||
        (
          typeof imageEntry === "string"
            ? imageEntry
            : imageEntry?.path
        );

      return `
        <article class="service-card">

          ${renderImage(
            imagePath,
            `Imagem ilustrativa de ${item.name || "massoterapia"}`,
            "service-image"
          )}

          <div class="service-content">

            <h3>
              ${escapeHTML(item.name)}
            </h3>

            ${item.duration ? `
              <span class="service-duration">
                ${escapeHTML(item.duration)}
              </span>
            ` : ""}

            <p>
              ${escapeHTML(
                item.description || ""
              )}
            </p>

            ${item.recommendedFor ? `
              <p class="service-recommendation">
                ${escapeHTML(
                  item.recommendedFor
                )}
              </p>
            ` : ""}

          </div>

        </article>
      `;
    }
  ).join("");

  const differentialList = Array.isArray(
    professional.differentials
  )
    ? professional.differentials
    : [];

  const differentialDescriptions =
    professional.differentialDescriptions || {};

  const differentials =
    differentialList.map(item => {

      const title =
        typeof item === "string"
          ? item
          : item?.title || "";

      const description =
        typeof item === "string"
          ? differentialDescriptions[item] || ""
          : item?.description || "";

      return `
        <li class="differential-item">

          <h3>${escapeHTML(title)}</h3>

          ${description ? `
            <p>${escapeHTML(description)}</p>
          ` : ""}

        </li>
      `;

    }).join("");

  const neighborhoods =
    Array.isArray(contact.neighborhoods)
      ? contact.neighborhoods
      : [];

  const location = [
    ...neighborhoods,
    contact.city,
    contact.state
  ].filter(Boolean).join(" · ");

  const experience =
    Number.isInteger(
      professional.experienceYears
    ) && professional.experienceYears > 0
      ? `
        <div class="experience">
          <strong>
            ${professional.experienceYears} anos
          </strong>
          <span>
            de experiência profissional
          </span>
        </div>
      `
      : "";

  return `<!DOCTYPE html>
<html lang="pt-BR">

<head>

  <meta charset="UTF-8">

  <meta
    name="viewport"
    content="width=device-width, initial-scale=1"
  >

  <title>
    ${escapeHTML(seo.title || name)}
  </title>

  <meta
    name="description"
    content="${escapeHTML(
      seo.description || ""
    )}"
  >

  <meta
    name="robots"
    content="${
      preview || !seo.indexable
        ? "noindex, nofollow"
        : "index, follow"
    }"
  >

  <link
    rel="stylesheet"
    href="/styles/landing.css"
  >

  <style>

    :root {

      --primary: ${
        safeColor(colors.primary, "#355965")
      };

      --secondary: ${
        safeColor(colors.secondary, "#A7CCC7")
      };

      --accent: ${
        safeColor(colors.accent, "#929B80")
      };

      --background: ${
        safeColor(colors.background, "#F7F4EC")
      };

      --surface: ${
        safeColor(colors.surface, "#E8DECE")
      };

      --text: ${
        safeColor(colors.text, "#303A38")
      };

      --page-image: ${
        cssImage(images.background)
      };

      --silk-image: ${
        cssImage(images.silk)
      };

      --water-image: ${
        cssImage(images.waterReflections)
      };

      --footer-image: ${
        cssImage(images.footer)
      };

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

    <div class="brand-identity">

      <h1>${escapeHTML(name)}</h1>

      <span>
        ${escapeHTML(professional.title)}
        ${contact.city ? `
          | ${escapeHTML(contact.city)}
        ` : ""}
      </span>

    </div>

    <details class="site-menu">

      <summary aria-label="Abrir menu">
        &#9776;
      </summary>

      <nav aria-label="Menu principal">

        <a href="#inicio">
          Início
        </a>

        <a href="#sobre">
          Conheça ${escapeHTML(name)}
        </a>

        <a href="#experiencias">
          Experiências
        </a>

        <a href="#atendimento">
          Atendimento
        </a>

      </nav>

    </details>

  </header>

  <main>

    <section class="hero" id="inicio">

      ${renderImage(
        images.hero,
        name,
        "hero-image",
        true
      )}

      <div class="hero-content">

        <span class="location">
          ${escapeHTML(contact.city)}
        </span>

        <h2>
          ${escapeHTML(
            professional.headline
          )}
        </h2>

        <p class="hero-description">
          ${escapeHTML(
            professional.subtitle ||
            "Uma experiência de cuidado corporal, presença e bem-estar."
          )}
        </p>

        ${bookingButton(
          "Reserve seu momento"
        )}

      </div>

    </section>

    ${experience}

    <section
      class="presentation"
      id="sobre"
    >

      ${renderImage(
        images.presentation,
        name,
        "presentation-image"
      )}

      <div class="presentation-content">

        <h2>
          Conheça ${escapeHTML(name)}
        </h2>

        <p>
          ${escapeHTML(
            professional.presentation
          )}
        </p>

      </div>

    </section>

    ${services ? `
      <section
        class="services"
        id="experiencias"
      >

        <h2>
          Experiências terapêuticas
        </h2>

        <div class="services-grid">

          ${services}

        </div>

      </section>
    ` : ""}

    ${differentials ? `
      <section class="differentials">

        <h2>
          Cuidado em cada detalhe
        </h2>

        <ul class="differentials-grid">
          ${differentials}
        </ul>

      </section>
    ` : ""}

    <section
      class="information"
      id="atendimento"
    >

      <h2>
        Informações de atendimento
      </h2>

      <dl>

        <dt>Localização</dt>

        <dd>
          ${escapeHTML(location)}
        </dd>

        <dt>Horários</dt>

        <dd>
          ${escapeHTML(
            contact.openingHours
          )}
        </dd>

        ${contact.appointmentRequired ? `
          <dt>Agendamento</dt>
          <dd>
            Atendimento com hora marcada.
          </dd>
        ` : ""}

      </dl>

      ${bookingButton()}

    </section>

    <section class="closing-section">

      <div class="closing-content">

        <h2>
          ${escapeHTML(
            professional.closingHeadline ||
            "Reserve um tempo para você."
          )}
        </h2>

        ${professional.closingText ? `
          <p>
            ${escapeHTML(
              professional.closingText
            )}
          </p>
        ` : ""}

        ${bookingButton()}

      </div>

    </section>

  </main>

  <footer class="site-footer">

    <strong>${escapeHTML(name)}</strong>

    <p>
      ${escapeHTML(professional.title)}
    </p>

    <p>
      ${escapeHTML(contact.city)}
    </p>

  </footer>

</body>

</html>`;
}
