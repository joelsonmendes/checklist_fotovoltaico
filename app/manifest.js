export default function manifest() {
  return {
    id: "/",
    name: "Checklist Fotovoltaico · SENAI Hub",
    short_name: "Checklist FV",
    description: "Checklist de instalação e comissionamento fotovoltaico.",
    lang: "pt-BR",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#0b132b",
    theme_color: "#0b132b",
    icons: [
      { src: "/app-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/app-512.png", sizes: "512x512", type: "image/png", purpose: "any maskable" }
    ]
  };
}
