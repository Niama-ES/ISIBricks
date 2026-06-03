// ─────────────────────────────────────────────────────────────────────────────
// ACMECORP DATA PORTAL — Design System
// Inspiré de SAP Fiori + Salesforce Lightning
// Light mode, enterprise, professionnel
// ─────────────────────────────────────────────────────────────────────────────

export const C = {
  // Backgrounds
  pageBg:        "#F5F6F8",   // fond de page gris très léger
  surfacePrimary:"#FFFFFF",   // cartes, panneaux
  surfaceSecond: "#F0F2F5",   // fond secondaire, headers de table
  surfaceThird:  "#E8EBF0",   // fond tertiaire, zones inactives

  // Borders
  borderLight:   "#DDE1E8",   // bordure légère
  borderMedium:  "#C8CDD8",   // bordure normale
  borderStrong:  "#A8B0BF",   // bordure forte

  // Text
  textPrimary:   "#1A2332",   // texte principal (quasi noir bleuté)
  textSecond:    "#4A5568",   // texte secondaire
  textMuted:     "#8896A8",   // texte désactivé
  textPlacehld:  "#B0BAC8",   // placeholder

  // Brand Blue (SAP-like)
  blue:          "#0064D8",   // bleu primaire
  blueDark:      "#0050B3",   // bleu hover
  blueLight:     "#E8F0FB",   // fond bleu clair
  blueBorder:    "#B3CFEF",   // bordure bleue

  // Success Green
  green:         "#1A7F4B",
  greenLight:    "#E8F5EE",
  greenBorder:   "#A8D5BC",
  greenText:     "#145C37",

  // Warning Orange
  orange:        "#B45309",
  orangeLight:   "#FEF3E2",
  orangeBorder:  "#F6D28A",
  orangeText:    "#92400E",

  // Danger Red
  red:           "#C41E3A",
  redLight:      "#FEE8EC",
  redBorder:     "#F4A4B0",
  redText:       "#9B1530",

  // Purple (schema evolution)
  purple:        "#6B46C1",
  purpleLight:   "#F0EBFF",
  purpleBorder:  "#C4B5FD",
  purpleText:    "#4C1D95",

  // Mono font
  mono:          "'Courier New', 'Lucida Console', monospace",
  // Body font
  body:          "'Segoe UI', 'Helvetica Neue', Arial, sans-serif",
};

// Styles réutilisables
export const S = {
  // Badge de section (ex: "ÉTAPE 1 — DATA COLLECTOR")
  stageBadge: (color = C.blue, bgColor = C.blueLight, border = C.blueBorder) => ({
    display: "inline-block",
    background: bgColor,
    color: color,
    border: `1px solid ${border}`,
    borderRadius: 4,
    padding: "3px 10px",
    fontSize: 11,
    fontWeight: 700,
    letterSpacing: "0.08em",
    marginBottom: 8,
    fontFamily: C.mono,
  }),

  // Titre de section
  stageTitle: {
    color: C.textPrimary,
    fontSize: 22,
    fontWeight: 700,
    marginBottom: 6,
    fontFamily: C.body,
    letterSpacing: "-0.01em",
  },

  // Sous-titre
  stageSub: {
    color: C.textSecond,
    fontSize: 13,
    lineHeight: "1.6",
    maxWidth: 600,
  },

  // Carte / panneau
  card: {
    background: C.surfacePrimary,
    border: `1px solid ${C.borderLight}`,
    borderRadius: 8,
    boxShadow: "0 1px 4px rgba(0,0,0,0.06)",
  },

  // Header de carte
  cardHeader: {
    padding: "10px 14px",
    background: C.surfaceSecond,
    borderBottom: `1px solid ${C.borderLight}`,
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
  },

  // Bouton primaire
  btnPrimary: {
    background: C.blue,
    color: "#fff",
    border: "none",
    borderRadius: 6,
    padding: "9px 20px",
    fontSize: 13,
    fontWeight: 600,
    cursor: "pointer",
    fontFamily: C.body,
    transition: "background 0.15s",
  },

  // Bouton désactivé
  btnDisabled: {
    background: C.surfaceThird,
    color: C.textMuted,
    border: `1px solid ${C.borderLight}`,
    borderRadius: 6,
    padding: "9px 20px",
    fontSize: 13,
    fontWeight: 600,
    cursor: "not-allowed",
    fontFamily: C.body,
  },

  // Bouton danger
  btnDanger: {
    background: C.redLight,
    color: C.red,
    border: `1px solid ${C.redBorder}`,
    borderRadius: 6,
    padding: "9px 20px",
    fontSize: 13,
    fontWeight: 600,
    cursor: "pointer",
    fontFamily: C.body,
  },

  // Alert banner
  alertSuccess: {
    background: C.greenLight,
    border: `1px solid ${C.greenBorder}`,
    borderRadius: 6,
    padding: "10px 14px",
    color: C.greenText,
    fontSize: 13,
    fontFamily: C.body,
  },
  alertWarning: {
    background: C.orangeLight,
    border: `1px solid ${C.orangeBorder}`,
    borderRadius: 6,
    padding: "10px 14px",
    color: C.orangeText,
    fontSize: 13,
    fontFamily: C.body,
  },
  alertError: {
    background: C.redLight,
    border: `1px solid ${C.redBorder}`,
    borderRadius: 6,
    padding: "10px 14px",
    color: C.redText,
    fontSize: 13,
    fontFamily: C.body,
  },
  alertInfo: {
    background: C.blueLight,
    border: `1px solid ${C.blueBorder}`,
    borderRadius: 6,
    padding: "10px 14px",
    color: C.blue,
    fontSize: 13,
    fontFamily: C.body,
  },

  // Code inline
  code: (variant = "default") => ({
    background: variant === "error" ? C.redLight : variant === "purple" ? C.purpleLight : C.surfaceSecond,
    color: variant === "error" ? C.red : variant === "purple" ? C.purple : C.textSecond,
    padding: "1px 5px",
    borderRadius: 3,
    fontSize: 12,
    fontFamily: C.mono,
    border: `1px solid ${variant === "error" ? C.redBorder : variant === "purple" ? C.purpleBorder : C.borderLight}`,
  }),

  // Ligne de table
  tableRow: {
    display: "flex",
    alignItems: "center",
    padding: "8px 12px",
    borderBottom: `1px solid ${C.borderLight}`,
    fontSize: 13,
    fontFamily: C.mono,
    color: C.textSecond,
    background: C.surfacePrimary,
  },

  // Progress bar wrap
  progressWrap: {
    height: 6,
    background: C.surfaceThird,
    borderRadius: 3,
    overflow: "hidden",
  },
};

// CSS global à injecter dans App.jsx
export const GLOBAL_CSS = `
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body {
    background: ${C.pageBg};
    font-family: ${C.body};
    color: ${C.textPrimary};
    -webkit-font-smoothing: antialiased;
  }
  button:focus { outline: 2px solid ${C.blue}; outline-offset: 2px; }
  input:focus { outline: 2px solid ${C.blue}; outline-offset: 0; }
  ::-webkit-scrollbar { width: 6px; height: 6px; }
  ::-webkit-scrollbar-track { background: ${C.surfaceSecond}; }
  ::-webkit-scrollbar-thumb { background: ${C.borderMedium}; border-radius: 3px; }

  @keyframes fadeInLine {
    from { opacity: 0; transform: translateX(-6px); }
    to   { opacity: 1; transform: translateX(0); }
  }
  @keyframes pulse {
    0%, 100% { opacity: 1; }
    50%       { opacity: 0.55; }
  }
  @keyframes slideDown {
    from { opacity: 0; transform: translateY(-10px); }
    to   { opacity: 1; transform: translateY(0); }
  }
  @keyframes obstacleAppear {
    from { opacity: 0; transform: translateX(-50%) scale(0.75); }
    to   { opacity: 1; transform: translateX(-50%) scale(1); }
  }
  @keyframes flashRed {
    0%, 100% { background: ${C.surfacePrimary}; }
    50%       { background: ${C.redLight}; }
  }
`;
