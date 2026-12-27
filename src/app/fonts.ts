import localFont from "next/font/local";

// The typefaces live in the repository, so a build never downloads anything.
// The woff2 files are the unmodified ones Google Fonts serves (all under the
// SIL Open Font License, see the OFL.txt next to each family).
//
// Google splits every family into character sets. next/font/local gives each
// call one unicode-range, hence one call per set; globals.css joins the sets
// back into --font-lora, --font-jakarta, --font-cormorant and --font-literata.
// Only the Latin sets are preloaded, the others load when a page needs them.
//
// Each file is a variable font listed once per weight on purpose: a browser
// then picks the nearest listed weight, exactly as with next/font/google.
// The options have to stay literals, next/font reads them at compile time.

// Lora
const loraLatin = localFont({
  variable: "--font-lora-latin",
  src: [
    { path: "./fonts/lora/lora-latin.woff2", weight: "400", style: "normal" },
    { path: "./fonts/lora/lora-latin.woff2", weight: "600", style: "normal" },
    { path: "./fonts/lora/lora-latin.woff2", weight: "700", style: "normal" },
    { path: "./fonts/lora/lora-latin-italic.woff2", weight: "400", style: "italic" },
    { path: "./fonts/lora/lora-latin-italic.woff2", weight: "600", style: "italic" },
    { path: "./fonts/lora/lora-latin-italic.woff2", weight: "700", style: "italic" },
  ],
  adjustFontFallback: false,
  declarations: [
    {
      prop: "unicode-range",
      value:
        "U+0-FF, U+131, U+152-153, U+2BB-2BC, U+2C6, U+2DA, U+2DC, U+304, U+308, U+329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD",
    },
  ],
});

const loraLatinExt = localFont({
  variable: "--font-lora-latin-ext",
  src: [
    { path: "./fonts/lora/lora-latin-ext.woff2", weight: "400", style: "normal" },
    { path: "./fonts/lora/lora-latin-ext.woff2", weight: "600", style: "normal" },
    { path: "./fonts/lora/lora-latin-ext.woff2", weight: "700", style: "normal" },
    { path: "./fonts/lora/lora-latin-ext-italic.woff2", weight: "400", style: "italic" },
    { path: "./fonts/lora/lora-latin-ext-italic.woff2", weight: "600", style: "italic" },
    { path: "./fonts/lora/lora-latin-ext-italic.woff2", weight: "700", style: "italic" },
  ],
  adjustFontFallback: false,
  declarations: [
    {
      prop: "unicode-range",
      value:
        "U+100-2BA, U+2BD-2C5, U+2C7-2CC, U+2CE-2D7, U+2DD-2FF, U+304, U+308, U+329, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C4, U+2113, U+2C60-2C7F, U+A720-A7FF",
    },
  ],
});

const loraSymbols = localFont({
  variable: "--font-lora-symbols",
  src: [
    { path: "./fonts/lora/lora-symbols.woff2", weight: "400", style: "normal" },
    { path: "./fonts/lora/lora-symbols.woff2", weight: "600", style: "normal" },
    { path: "./fonts/lora/lora-symbols.woff2", weight: "700", style: "normal" },
    { path: "./fonts/lora/lora-symbols-italic.woff2", weight: "400", style: "italic" },
    { path: "./fonts/lora/lora-symbols-italic.woff2", weight: "600", style: "italic" },
    { path: "./fonts/lora/lora-symbols-italic.woff2", weight: "700", style: "italic" },
  ],
  preload: false,
  adjustFontFallback: false,
  declarations: [
    {
      prop: "unicode-range",
      value:
        "U+1-C, U+E-1F, U+7F-9F, U+20DD-20E0, U+20E2-20E4, U+2150-218F, U+2190, U+2192, U+2194-2199, U+21AF, U+21E6-21F0, U+21F3, U+2218-2219, U+2299, U+22C4-22C6, U+2300-243F, U+2440-244A, U+2460-24FF, U+25A0-27BF, U+28??, U+2921-2922, U+2981, U+29BF, U+29EB, U+2B??, U+4DC0-4DFF, U+FFF9-FFFB, U+10140-1018E, U+10190-1019C, U+101A0, U+101D0-101FD, U+102E0-102FB, U+10E60-10E7E, U+1D2C0-1D2D3, U+1D2E0-1D37F, U+1F0??, U+1F100-1F1AE, U+1F1E6-1F1FF, U+1F30D-1F30F, U+1F315, U+1F31C, U+1F31E, U+1F320-1F32C, U+1F336, U+1F378, U+1F37D, U+1F382, U+1F393-1F39F, U+1F3A7-1F3A8, U+1F3AC-1F3AF, U+1F3C2, U+1F3C4-1F3C6, U+1F3CA-1F3CE, U+1F3D4-1F3E0, U+1F3ED, U+1F3F1-1F3F3, U+1F3F5-1F3F7, U+1F408, U+1F415, U+1F41F, U+1F426, U+1F43F, U+1F441-1F442, U+1F444, U+1F446-1F449, U+1F44C-1F44E, U+1F453, U+1F46A, U+1F47D, U+1F4A3, U+1F4B0, U+1F4B3, U+1F4B9, U+1F4BB, U+1F4BF, U+1F4C8-1F4CB, U+1F4D6, U+1F4DA, U+1F4DF, U+1F4E3-1F4E6, U+1F4EA-1F4ED, U+1F4F7, U+1F4F9-1F4FB, U+1F4FD-1F4FE, U+1F503, U+1F507-1F50B, U+1F50D, U+1F512-1F513, U+1F53E-1F54A, U+1F54F-1F5FA, U+1F610, U+1F650-1F67F, U+1F687, U+1F68D, U+1F691, U+1F694, U+1F698, U+1F6AD, U+1F6B2, U+1F6B9-1F6BA, U+1F6BC, U+1F6C6-1F6CF, U+1F6D3-1F6D7, U+1F6E0-1F6EA, U+1F6F0-1F6F3, U+1F6F7-1F6FC, U+1F700-1F80B, U+1F810-1F847, U+1F850-1F859, U+1F860-1F887, U+1F890-1F8AD, U+1F8B0-1F8BB, U+1F8C0-1F8C1, U+1F8D0-1F8D8, U+1F900-1F90B, U+1F93B, U+1F946, U+1F984, U+1F996, U+1F9E9, U+1FA00-1FA6F, U+1FA70-1FA7C, U+1FA80-1FAC6, U+1FAC8, U+1FACC-1FADD, U+1FADF-1FAEB, U+1FAEF-1FAFA, U+1FB??",
    },
  ],
});

const loraMath = localFont({
  variable: "--font-lora-math",
  src: [
    { path: "./fonts/lora/lora-math.woff2", weight: "400", style: "normal" },
    { path: "./fonts/lora/lora-math.woff2", weight: "600", style: "normal" },
    { path: "./fonts/lora/lora-math.woff2", weight: "700", style: "normal" },
    { path: "./fonts/lora/lora-math-italic.woff2", weight: "400", style: "italic" },
    { path: "./fonts/lora/lora-math-italic.woff2", weight: "600", style: "italic" },
    { path: "./fonts/lora/lora-math-italic.woff2", weight: "700", style: "italic" },
  ],
  preload: false,
  adjustFontFallback: false,
  declarations: [
    {
      prop: "unicode-range",
      value:
        "U+302-303, U+305, U+307-308, U+310, U+312, U+315, U+31A, U+326-327, U+32C, U+32F-330, U+332-333, U+338, U+33A, U+346, U+34D, U+391-3A1, U+3A3-3A9, U+3B1-3C9, U+3D1, U+3D5-3D6, U+3F0-3F1, U+3F4-3F5, U+2016-2017, U+2034-2038, U+203C, U+2040, U+2043, U+2047, U+2050, U+2057, U+205F, U+2070-2071, U+2074-209F, U+20D0-20DC, U+20E1, U+20E5-20EF, U+2100-2112, U+2114-2115, U+2117-2121, U+2123-214F, U+2190, U+2192, U+2194-21AE, U+21B0-21E5, U+21F1-21F2, U+21F4-2211, U+2213-2214, U+2216-22FF, U+2308-230B, U+2310, U+2319, U+231C-2321, U+2336-237A, U+237C, U+2395, U+239B-23B7, U+23D0, U+23DC-23E1, U+2474-2475, U+25AF, U+25B3, U+25B7, U+25BD, U+25C1, U+25CA, U+25CC, U+25FB, U+266D-266F, U+27C0-27FF, U+2900-2AFF, U+2B0E-2B11, U+2B30-2B4C, U+2BFE, U+3030, U+FF5B, U+FF5D, U+1D400-1D7FF, U+1EE??",
    },
  ],
});

// DM Sans
// The interface typeface. DM Sans reads cleanly at the small sizes the chrome
// uses and stays out of the way of Literata, which carries the scripture.
const jakartaLatin = localFont({
  variable: "--font-jakarta-latin",
  src: [
    { path: "./fonts/dm-sans/dm-sans-latin.woff2", weight: "400", style: "normal" },
    { path: "./fonts/dm-sans/dm-sans-latin.woff2", weight: "500", style: "normal" },
    { path: "./fonts/dm-sans/dm-sans-latin.woff2", weight: "600", style: "normal" },
    { path: "./fonts/dm-sans/dm-sans-latin.woff2", weight: "700", style: "normal" },
  ],
  adjustFontFallback: false,
  declarations: [
    {
      prop: "unicode-range",
      value:
        "U+0-FF, U+131, U+152-153, U+2BB-2BC, U+2C6, U+2DA, U+2DC, U+304, U+308, U+329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD",
    },
  ],
});

const jakartaLatinExt = localFont({
  variable: "--font-jakarta-latin-ext",
  src: [
    { path: "./fonts/dm-sans/dm-sans-latin-ext.woff2", weight: "400", style: "normal" },
    { path: "./fonts/dm-sans/dm-sans-latin-ext.woff2", weight: "500", style: "normal" },
    { path: "./fonts/dm-sans/dm-sans-latin-ext.woff2", weight: "600", style: "normal" },
    { path: "./fonts/dm-sans/dm-sans-latin-ext.woff2", weight: "700", style: "normal" },
  ],
  adjustFontFallback: false,
  declarations: [
    {
      prop: "unicode-range",
      value:
        "U+100-2BA, U+2BD-2C5, U+2C7-2CC, U+2CE-2D7, U+2DD-2FF, U+304, U+308, U+329, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C4, U+2113, U+2C60-2C7F, U+A720-A7FF",
    },
  ],
});

// Cormorant Garamond
const cormorantLatin = localFont({
  variable: "--font-cormorant-latin",
  src: [
    { path: "./fonts/cormorant-garamond/cormorant-garamond-latin.woff2", weight: "400", style: "normal" },
    { path: "./fonts/cormorant-garamond/cormorant-garamond-latin.woff2", weight: "600", style: "normal" },
    { path: "./fonts/cormorant-garamond/cormorant-garamond-latin-italic.woff2", weight: "400", style: "italic" },
    { path: "./fonts/cormorant-garamond/cormorant-garamond-latin-italic.woff2", weight: "600", style: "italic" },
  ],
  adjustFontFallback: false,
  declarations: [
    {
      prop: "unicode-range",
      value:
        "U+0-FF, U+131, U+152-153, U+2BB-2BC, U+2C6, U+2DA, U+2DC, U+304, U+308, U+329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD",
    },
  ],
});

const cormorantLatinExt = localFont({
  variable: "--font-cormorant-latin-ext",
  src: [
    { path: "./fonts/cormorant-garamond/cormorant-garamond-latin-ext.woff2", weight: "400", style: "normal" },
    { path: "./fonts/cormorant-garamond/cormorant-garamond-latin-ext.woff2", weight: "600", style: "normal" },
    { path: "./fonts/cormorant-garamond/cormorant-garamond-latin-ext-italic.woff2", weight: "400", style: "italic" },
    { path: "./fonts/cormorant-garamond/cormorant-garamond-latin-ext-italic.woff2", weight: "600", style: "italic" },
  ],
  adjustFontFallback: false,
  declarations: [
    {
      prop: "unicode-range",
      value:
        "U+100-2BA, U+2BD-2C5, U+2C7-2CC, U+2CE-2D7, U+2DD-2FF, U+304, U+308, U+329, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C4, U+2113, U+2C60-2C7F, U+A720-A7FF",
    },
  ],
});

// Literata
const literataLatin = localFont({
  variable: "--font-literata-latin",
  src: [
    { path: "./fonts/literata/literata-latin.woff2", weight: "400", style: "normal" },
    { path: "./fonts/literata/literata-latin.woff2", weight: "500", style: "normal" },
    { path: "./fonts/literata/literata-latin.woff2", weight: "600", style: "normal" },
    { path: "./fonts/literata/literata-latin-italic.woff2", weight: "400", style: "italic" },
    { path: "./fonts/literata/literata-latin-italic.woff2", weight: "500", style: "italic" },
    { path: "./fonts/literata/literata-latin-italic.woff2", weight: "600", style: "italic" },
  ],
  adjustFontFallback: false,
  declarations: [
    {
      prop: "unicode-range",
      value:
        "U+0-FF, U+131, U+152-153, U+2BB-2BC, U+2C6, U+2DA, U+2DC, U+304, U+308, U+329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD",
    },
  ],
});

const literataLatinExt = localFont({
  variable: "--font-literata-latin-ext",
  src: [
    { path: "./fonts/literata/literata-latin-ext.woff2", weight: "400", style: "normal" },
    { path: "./fonts/literata/literata-latin-ext.woff2", weight: "500", style: "normal" },
    { path: "./fonts/literata/literata-latin-ext.woff2", weight: "600", style: "normal" },
    { path: "./fonts/literata/literata-latin-ext-italic.woff2", weight: "400", style: "italic" },
    { path: "./fonts/literata/literata-latin-ext-italic.woff2", weight: "500", style: "italic" },
    { path: "./fonts/literata/literata-latin-ext-italic.woff2", weight: "600", style: "italic" },
  ],
  adjustFontFallback: false,
  declarations: [
    {
      prop: "unicode-range",
      value:
        "U+100-2BA, U+2BD-2C5, U+2C7-2CC, U+2CE-2D7, U+2DD-2FF, U+304, U+308, U+329, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C4, U+2113, U+2C60-2C7F, U+A720-A7FF",
    },
  ],
});

const literataGreek = localFont({
  variable: "--font-literata-greek",
  src: [
    { path: "./fonts/literata/literata-greek.woff2", weight: "400", style: "normal" },
    { path: "./fonts/literata/literata-greek.woff2", weight: "500", style: "normal" },
    { path: "./fonts/literata/literata-greek.woff2", weight: "600", style: "normal" },
    { path: "./fonts/literata/literata-greek-italic.woff2", weight: "400", style: "italic" },
    { path: "./fonts/literata/literata-greek-italic.woff2", weight: "500", style: "italic" },
    { path: "./fonts/literata/literata-greek-italic.woff2", weight: "600", style: "italic" },
  ],
  preload: false,
  adjustFontFallback: false,
  declarations: [
    {
      prop: "unicode-range",
      value:
        "U+370-377, U+37A-37F, U+384-38A, U+38C, U+38E-3A1, U+3A3-3FF",
    },
  ],
});

const literataGreekExt = localFont({
  variable: "--font-literata-greek-ext",
  src: [
    { path: "./fonts/literata/literata-greek-ext.woff2", weight: "400", style: "normal" },
    { path: "./fonts/literata/literata-greek-ext.woff2", weight: "500", style: "normal" },
    { path: "./fonts/literata/literata-greek-ext.woff2", weight: "600", style: "normal" },
    { path: "./fonts/literata/literata-greek-ext-italic.woff2", weight: "400", style: "italic" },
    { path: "./fonts/literata/literata-greek-ext-italic.woff2", weight: "500", style: "italic" },
    { path: "./fonts/literata/literata-greek-ext-italic.woff2", weight: "600", style: "italic" },
  ],
  preload: false,
  adjustFontFallback: false,
  declarations: [
    {
      prop: "unicode-range",
      value:
        "U+1F??",
    },
  ],
});

/** Class names that define the variables of every character set; put them on <body>. */
export const fontVariables = [
  loraLatin.variable,
  loraLatinExt.variable,
  loraSymbols.variable,
  loraMath.variable,
  jakartaLatin.variable,
  jakartaLatinExt.variable,
  cormorantLatin.variable,
  cormorantLatinExt.variable,
  literataLatin.variable,
  literataLatinExt.variable,
  literataGreek.variable,
  literataGreekExt.variable,
].join(" ");
