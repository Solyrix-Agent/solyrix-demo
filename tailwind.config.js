/** @type {import('tailwindcss').Config} */

const colors = require("tailwindcss/colors");

// Elevenlabs UI Design System - Dark-first palette with violet accents
const elevenLabsColors = {
    // Primary violet accent (matching Elevenlabs UI)
    primary: {
        50: "#f1f4ff",
        100: "#e3e8ff",
        200: "#c7d1ff",
        300: "#abbaff",
        400: "#899eff",
        500: "#5271ff",
        600: "#4763e0",
        700: "#3e55c2",
        800: "#32459e",
        900: "#27367a",
        950: "#1d285c",
    },
    // Additional accent colors for variety
    accent: {
        cyan: "#06b6d4",
        emerald: "#10b981",
        amber: "#f59e0b",
        rose: "#f43f5e",
    },
};

const shades = [
    "50",
    "100",
    "200",
    "300",
    "400",
    "500",
    "600",
    "700",
    "800",
    "900",
    "950",
];

const colorList = [
    "gray",
    "primary",
    "violet",
    "purple",
    "cyan",
    "emerald",
    "amber",
    "rose",
];

const uiElements = [
    "bg",
    "selection:bg",
    "border",
    "text",
    "hover:bg",
    "hover:border",
    "hover:text",
    "ring",
    "focus:ring",
    "from",
    "to",
    "via",
];

let customShadows = {};
let shadowNames = [];

// Create glow shadows for interactive elements
/* Glow generation removed */

const safelist = [
    "bg-black",
    "bg-white",
    "transparent",
    "object-cover",
    "object-contain",
    ...shadowNames,
    ...shades.flatMap((shade) => [
        ...colorList.flatMap((color) => [
            ...uiElements.flatMap((element) => [`${element}-${color}-${shade}`]),
        ]),
    ]),
];

module.exports = {
    content: [
        "./app/**/*.{js,ts,jsx,tsx,mdx}",
        "./components/**/*.{js,ts,jsx,tsx,mdx}"
    ],
    darkMode: "class",
    theme: {
        colors: {
            transparent: "transparent",
            current: "currentColor",
            black: colors.black,
            white: colors.white,
            gray: colors.slate,
            primary: elevenLabsColors.primary,
            violet: colors.violet,
            purple: colors.purple,
            cyan: colors.cyan,
            emerald: colors.emerald,
            amber: colors.amber,
            rose: colors.rose,
            blue: colors.blue,
            green: colors.green,
            red: colors.red,
        },
        extend: {
            dropShadow: {
                // Glows removed for flat design
            },
            boxShadow: {
                // Custom shadows removed
                glass: "0 8px 32px 0 rgba(0, 0, 0, 0.37)",
                "glass-lg": "0 16px 48px 0 rgba(0, 0, 0, 0.5)",
            },
            backdropBlur: {
                xs: "2px",
                sm: "4px",
                DEFAULT: "8px",
                md: "12px",
                lg: "16px",
                xl: "24px",
            },
            borderRadius: {
                sm: "0.375rem",
                DEFAULT: "0.5rem",
                md: "0.625rem",
                lg: "0.75rem",
                xl: "1rem",
            },
            backgroundImage: {
                "gradient-radial": "radial-gradient(var(--tw-gradient-stops))",
                "gradient-conic": "conic-gradient(from 180deg at 50% 50%, var(--tw-gradient-stops))",
            },
        },
    },
    plugins: [],
    safelist,
};
