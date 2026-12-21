/** @type {import('tailwindcss').Config} */
const color = (name) => ({
  DEFAULT: `hsl(var(--${name}))`,
  foreground: `hsl(var(--${name}-foreground))`,
});

module.exports = {
  darkMode: ["class"],
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    container: { center: true, padding: "1rem", screens: { "2xl": "1280px" } },
    extend: {
      fontFamily: {
        heading: ["var(--font-heading)"],
        body: ["var(--font-body)"],
        arabic: ["Cairo", "var(--font-body)"],
      },
      colors: {
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: color("primary"),
        secondary: color("secondary"),
        destructive: color("destructive"),
        muted: color("muted"),
        accent: color("accent"),
        popover: color("popover"),
        card: color("card"),
        sale: color("sale"),
        success: color("success"),
        warning: color("warning"),
        tint: {
          pink: "hsl(var(--tint-pink))",
          lilac: "hsl(var(--tint-lilac))",
          mint: "hsl(var(--tint-mint))",
          peach: "hsl(var(--tint-peach))",
          sky: "hsl(var(--tint-sky))",
        },
      },
      borderRadius: {
        sm: "var(--radius-sm)",
        md: "var(--radius)",
        lg: "var(--radius-lg)",
        clay: "var(--radius-clay)",
      },
      boxShadow: {
        clay: "var(--shadow-clay)",
        "clay-sm": "var(--shadow-clay-sm)",
        "clay-inset": "var(--shadow-clay-inset)",
        "clay-pressed": "var(--shadow-clay-pressed)",
        "clay-primary": "var(--shadow-clay-primary)",
      },
      keyframes: {
        "fade-in-up": {
          from: { opacity: "0", transform: "translateY(16px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        "fade-in": { from: { opacity: "0" }, to: { opacity: "1" } },
        float: {
          "0%, 100%": { transform: "translateY(0) rotate(0deg)" },
          "50%": { transform: "translateY(-12px) rotate(2deg)" },
        },
        "pop-in": {
          "0%": { transform: "scale(0.6)", opacity: "0" },
          "70%": { transform: "scale(1.08)", opacity: "1" },
          "100%": { transform: "scale(1)" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
        marquee: { from: { transform: "translateX(0)" }, to: { transform: "translateX(-50%)" } },
        "marquee-rtl": { from: { transform: "translateX(0)" }, to: { transform: "translateX(50%)" } },
        "marquee-up": { from: { transform: "translateY(0)" }, to: { transform: "translateY(-50%)" } },
        "marquee-down": { from: { transform: "translateY(-50%)" }, to: { transform: "translateY(0)" } },
        "page-in": {
          "0%": { opacity: "0", transform: "translateY(14px) scale(0.995)", filter: "blur(6px)" },
          "100%": { opacity: "1", transform: "none", filter: "none" },
        },
        "icon-pop": {
          "0%": { transform: "scale(1)" },
          "40%": { transform: "scale(1.25) translateY(-2px)" },
          "100%": { transform: "scale(1)" },
        },
        "splash-fill": { from: { transform: "scaleX(0)" }, to: { transform: "scaleX(1)" } },
        "blob-morph": {
          "0%, 100%": { borderRadius: "42% 58% 60% 40% / 45% 45% 55% 55%" },
          "50%": { borderRadius: "58% 42% 40% 60% / 55% 60% 40% 45%" },
        },
      },
      animation: {
        "fade-in-up": "fade-in-up 0.6s cubic-bezier(0.22,1,0.36,1) both",
        "fade-in": "fade-in 0.4s ease-out both",
        float: "float 6s ease-in-out infinite",
        "pop-in": "pop-in 0.45s cubic-bezier(0.22,1,0.36,1) both",
        shimmer: "shimmer 1.8s linear infinite",
        marquee: "marquee 30s linear infinite",
        "marquee-rtl": "marquee-rtl 30s linear infinite",
        "marquee-up": "marquee-up 60s linear infinite",
        "marquee-down": "marquee-down 60s linear infinite",
        "page-in": "page-in 0.55s cubic-bezier(0.22,1,0.36,1) both",
        "icon-pop": "icon-pop 0.45s cubic-bezier(0.22,1.4,0.36,1)",
        "splash-fill": "splash-fill 1.4s cubic-bezier(0.22,1,0.36,1) infinite alternate",
        "blob-morph": "blob-morph 3s ease-in-out infinite",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
};
