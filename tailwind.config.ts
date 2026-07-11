import type { Config } from "tailwindcss";

export default {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        ink: "#12211b",
        forest: "#123d2d",
        mint: "#dff7eb",
        lime: "#b6f36b",
        cloud: "#f5f8f6",
        muted: "#5d6b64"
      },
      boxShadow: {
        card: "0 18px 45px -26px rgba(18,61,45,.28)",
        lift: "0 20px 50px -20px rgba(18,61,45,.34)"
      },
      borderRadius: {
        xl2: "1.35rem"
      },
      fontFamily: {
        sans: ["var(--font-sans)", "Arial", "sans-serif"]
      }
    }
  },
  plugins: []
} satisfies Config;
