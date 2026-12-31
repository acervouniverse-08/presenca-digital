export const config = Object.freeze({
  app: {
    name: "Presença Digital",
    version: "0.1.0",
    slogan: "Sua imagem, sua identidade.",
    author: "Vitória Araújo",
    locale: "pt-BR",
    timezone: "America/Fortaleza",
    currency: "BRL"
  },

  brand: {
    colors: {
      petroleum: "#355965",
      aqua: "#A7CCC7",
      ivory: "#F7F4EC",
      sand: "#E8DECE",
      sage: "#929B80",
      charcoal: "#303A38"
    },

    fonts: {
      heading: "Cormorant Garamond",
      body: "Montserrat"
    },

    concept: "Aquática, terapêutica e sofisticada"
  },

  commercial: {
    standardPrice: 350,
    promotionalPrice: 300,
    referralDiscount: 40,
    recurringCreationFee: false
  },

  template: {
    mobileFirst: true,
    customIdentity: true,
    professionalPresentation: true,
    informationBoard: true,
    services: true,
    location: true,
    openingHours: true,
    whatsappBooking: true,
    individualLink: true,
    basicSEO: true,
    testimonials: false,
    independentGallery: false,
    clientAdminPanel: false
  },

  artDirection: {
    primaryArchetype: "Amante",
    visualHapticPerception: true,
    individualColorPalette: true,
    individualTypography: true,
    sensoryCommunication: true,
    preserveProfessionalIdentity: true
  },

  security: {
    requireImageAuthorization: true,
    requireClientApproval: true,
    requirePublicationApproval: true,
    allowUnverifiedClaims: false
  }
});

export default config;
