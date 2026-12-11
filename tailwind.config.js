/** @type {import('tailwindcss').Config} */
module.exports = {
  // NOTE: Update this to include the paths to all files that contain Nativewind classes.
  content: ["./App.tsx", "./app/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  // The app is light only: dark mode is never switched on by the phone or browser setting.
  darkMode: "class",
  theme: {
    extend: {
      fontFamily: {
        jakarta: ["jakarta"],
        "jakarta-medium": ["jakartaMedium"],
        "jakarta-semibold": ["jakartaSemiBold"],
        "jakarta-bold": ["jakartaBold"],
        fira: ["fira"],
        arvo: ["arvo"]
      }
    },
  },
  plugins: [],
}