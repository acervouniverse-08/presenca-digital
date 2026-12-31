export function validateClient(client) {
  const errors = [];

  if (!client || typeof client !== "object") {
    return {
      valid: false,
      errors: ["Cadastro inválido."]
    };
  }

  if (!client.professional?.name?.trim()) {
    errors.push("Nome profissional obrigatório.");
  }

  if (
    typeof client.slug !== "string" ||
    !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(client.slug)
  ) {
    errors.push("Identificador do site inválido.");
  }

  if (!client.professional?.presentation?.trim()) {
    errors.push("Apresentação profissional obrigatória.");
  }

  if (
    !Array.isArray(client.professional?.services) ||
    client.professional.services.length === 0
  ) {
    errors.push("Informe pelo menos um serviço.");
  }

  const whatsapp = String(
    client.contact?.whatsapp || ""
  ).replace(/\D/g, "");

  if (!/^55[1-9]\d{9,10}$/.test(whatsapp)) {
    errors.push("Número de WhatsApp brasileiro inválido.");
  }

  if (!client.contact?.city?.trim()) {
    errors.push("Cidade obrigatória.");
  }

  if (!client.contact?.openingHours?.trim()) {
    errors.push("Horário de atendimento obrigatório.");
  }

  if (!client.identity?.concept?.trim()) {
    errors.push("Conceito visual obrigatório.");
  }

  const requiredColors = [
    "primary",
    "secondary",
    "accent",
    "background",
    "surface",
    "text"
  ];

  for (const color of requiredColors) {
    const value = client.identity?.colors?.[color];

    if (!/^#[0-9A-Fa-f]{6}$/.test(value || "")) {
      errors.push(`Cor inválida: ${color}.`);
    }
  }

  if (!client.images?.hero?.trim()) {
    errors.push("Fotografia principal obrigatória.");
  }

  return {
    valid: errors.length === 0,
    errors
  };
}

export function validatePublication(client) {
  const validation = validateClient(client);
  const errors = [...validation.errors];

  const approvals = [
    ["imageAuthorization", "Autorização das fotografias"],
    ["informationVerified", "Verificação das informações"],
    ["designApproved", "Aprovação da identidade visual"],
    ["publicationApproved", "Autorização de publicação"]
  ];

  for (const [key, label] of approvals) {
    if (client?.approval?.[key] !== true) {
      errors.push(`${label} pendente.`);
    }
  }

  return {
    valid: errors.length === 0,
    publicationAllowed: errors.length === 0,
    errors
  };
}
