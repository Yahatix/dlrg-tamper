/** @type {import('tailwindcss').Config}*/
const config = {
  content: ["./src/**/*.{html,js,svelte,ts}"],
  preflight: false,
  corePlugins: [["preflight", false]],

  theme: {
    extend: {},
  },

  plugins: [require("daisyui")],
  daisyui: {
    themeRoot: ".dlrg-tamper",
    prefix: "d-",
  },
};

module.exports = config;
