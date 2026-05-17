import localFont from "next/font/local";

/* ── Avenir Next Pro ────────────────────────────────── */
export const avenirNext = localFont({
  src: [
    {
      path: "../../fonts/Avenir-Next-Font/Avenir_Next_Pro/AvenirNextLTPro-UltLt.otf",
      weight: "300",
      style: "normal",
    },
    {
      path: "../../fonts/Avenir-Next-Font/Avenir_Next_Pro/AvenirNextLTPro-UltLtIt.otf",
      weight: "300",
      style: "italic",
    },
    {
      path: "../../fonts/Avenir-Next-Font/Avenir_Next_Pro/AvenirNextLTPro-Regular.otf",
      weight: "400",
      style: "normal",
    },
    {
      path: "../../fonts/Avenir-Next-Font/Avenir_Next_Pro/AvenirNextLTPro-It.otf",
      weight: "400",
      style: "italic",
    },
    {
      path: "../../fonts/Avenir-Next-Font/Avenir_Next_Pro/AvenirNextLTPro-Medium.otf",
      weight: "500",
      style: "normal",
    },
    {
      path: "../../fonts/Avenir-Next-Font/Avenir_Next_Pro/AvenirNextLTPro-MediumIt.otf",
      weight: "500",
      style: "italic",
    },
    {
      path: "../../fonts/Avenir-Next-Font/Avenir_Next_Pro/AvenirNextLTPro-Demi.otf",
      weight: "600",
      style: "normal",
    },
    {
      path: "../../fonts/Avenir-Next-Font/Avenir_Next_Pro/AvenirNextLTPro-DemiIt.otf",
      weight: "600",
      style: "italic",
    },
    {
      path: "../../fonts/Avenir-Next-Font/Avenir_Next_Pro/AvenirNextLTPro-Bold.otf",
      weight: "700",
      style: "normal",
    },
    {
      path: "../../fonts/Avenir-Next-Font/Avenir_Next_Pro/AvenirNextLTPro-BoldIt.otf",
      weight: "700",
      style: "italic",
    },
  ],
  variable: "--font-avenir",
  display: "swap",
});

/* ── Lato ───────────────────────────────────────────── */
export const lato = localFont({
  src: [
    {
      path: "../../fonts/lato/Lato-Light.ttf",
      weight: "300",
      style: "normal",
    },
    {
      path: "../../fonts/lato/Lato-LightItalic.ttf",
      weight: "300",
      style: "italic",
    },
    {
      path: "../../fonts/lato/Lato-Regular.ttf",
      weight: "400",
      style: "normal",
    },
    {
      path: "../../fonts/lato/Lato-Italic.ttf",
      weight: "400",
      style: "italic",
    },
    {
      path: "../../fonts/lato/Lato-Bold.ttf",
      weight: "700",
      style: "normal",
    },
    {
      path: "../../fonts/lato/Lato-BoldItalic.ttf",
      weight: "700",
      style: "italic",
    },
  ],
  variable: "--font-lato",
  display: "swap",
});

/* ── Montserrat ─────────────────────────────────────── */
export const montserrat = localFont({
  src: [
    {
      path: "../../fonts/montserrat/Montserrat-Regular.ttf",
      weight: "400",
      style: "normal",
    },
    {
      path: "../../fonts/montserrat/Montserrat-Italic.ttf",
      weight: "400",
      style: "italic",
    },
    {
      path: "../../fonts/montserrat/Montserrat-Medium.ttf",
      weight: "500",
      style: "normal",
    },
    {
      path: "../../fonts/montserrat/Montserrat-MediumItalic.ttf",
      weight: "500",
      style: "italic",
    },
    {
      path: "../../fonts/montserrat/Montserrat-SemiBold.ttf",
      weight: "600",
      style: "normal",
    },
    {
      path: "../../fonts/montserrat/Montserrat-SemiBoldItalic.ttf",
      weight: "600",
      style: "italic",
    },
    {
      path: "../../fonts/montserrat/Montserrat-Bold.ttf",
      weight: "700",
      style: "normal",
    },
    {
      path: "../../fonts/montserrat/Montserrat-BoldItalic.ttf",
      weight: "700",
      style: "italic",
    },
  ],
  variable: "--font-montserrat",
  display: "swap",
});

/* ── Montserrat Alternates ──────────────────────────── */
export const montserratAlt = localFont({
  src: [
    {
      path: "../../fonts/montserrat-alternates/MontserratAlternates-Regular.ttf",
      weight: "400",
      style: "normal",
    },
    {
      path: "../../fonts/montserrat-alternates/MontserratAlternates-Italic.ttf",
      weight: "400",
      style: "italic",
    },
    {
      path: "../../fonts/montserrat-alternates/MontserratAlternates-Medium.ttf",
      weight: "500",
      style: "normal",
    },
    {
      path: "../../fonts/montserrat-alternates/MontserratAlternates-MediumItalic.ttf",
      weight: "500",
      style: "italic",
    },
    {
      path: "../../fonts/montserrat-alternates/MontserratAlternates-SemiBold.ttf",
      weight: "600",
      style: "normal",
    },
    {
      path: "../../fonts/montserrat-alternates/MontserratAlternates-SemiBoldItalic.ttf",
      weight: "600",
      style: "italic",
    },
    {
      path: "../../fonts/montserrat-alternates/MontserratAlternates-Bold.ttf",
      weight: "700",
      style: "normal",
    },
    {
      path: "../../fonts/montserrat-alternates/MontserratAlternates-BoldItalic.ttf",
      weight: "700",
      style: "italic",
    },
  ],
  variable: "--font-montserrat-alt",
  display: "swap",
});

/* ── Yu Gothic ──────────────────────────────────────── */
export const yuGothic = localFont({
  src: [
    {
      path: "../../fonts/yu-gothic/yugothib.ttf",
      weight: "700",
      style: "normal",
    },
  ],
  variable: "--font-yu-gothic",
  display: "swap",
});
