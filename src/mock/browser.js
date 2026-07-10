/**
 * Mock de ambiente NUI (FiveM) para rodar no navegador durante o dev.
 */
import isBrowser from "@utils/isBrowser";

if (import.meta.env.DEV && isBrowser()) {
  const THEME_URL = "https://cdn.cdn.atmus.dev.br/theme.json";
  const BACKGROUND_URL = "https://cdn.cdn.atmus.dev.br/background-blur.jpg";
  const FAVICON_URL = "https://cdn.cdn.atmus.dev.br/favicon.png";

  // 1) Stub do resource name (usado por fetchNui/registerTheme).
  if (typeof window.GetParentResourceName !== "function") {
    window.GetParentResourceName = () => "selectspawn";
  }

  // 2) Intercepta as chamadas NUI no nível do axios.
  const realFetch = window.fetch.bind(window);
  let themeCache = null;

  const getTheme = async () => {
    if (themeCache) return themeCache;
    try {
      const res = await realFetch(THEME_URL);
      themeCache = await res.json();
    } catch (err) {
      console.warn("[mock] falha ao buscar theme.json, usando defaults", err);
      themeCache = {};
    }
    return themeCache;
  };

  const callbacks = {
    Theme: () => getTheme(),
    Play: (body) => {
      console.log("[mock] Play", body);
      return true;
    },
  };

  window.fetch = async (input, init) => {
    const url = typeof input === "string" ? input : (input?.url ?? "");
    const match = /^https?:\/\/(?:selectspawn|vrp|nui-fallback)\/(.+)$/.exec(url);
    if (!match) return realFetch(input, init);

    const method = match[1];
    let body = {};
    try {
      if (init?.body) body = JSON.parse(init.body);
    } catch {
      /* corpo não-JSON, ignora */
    }
    const handler = callbacks[method];
    const data = handler ? await handler(body) : {};
    return new Response(JSON.stringify(data ?? {}), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  };

  // 3) Favicon + fundo (simula a cena do jogo atrás da NUI transparente).
  const applyAssets = () => {
    let icon = document.querySelector("link[rel~='icon']");
    if (!icon) {
      icon = document.createElement("link");
      icon.rel = "icon";
      document.head.appendChild(icon);
    }
    icon.href = FAVICON_URL;

    const s = document.body.style;
    s.backgroundImage = `url("${BACKGROUND_URL}")`;
    s.backgroundSize = "cover";
    s.backgroundPosition = "center";
    s.backgroundRepeat = "no-repeat";
  };
  if (document.body) applyAssets();
  else document.addEventListener("DOMContentLoaded", applyAssets);

  const locations = [
    {
      Name: "Garagem Norte",
      Image: "garagem-norte.png",
      Coords: { x: 1695.8, y: 4785.2, z: 41.9 },
    },
    {
      Name: "Garagem Paleto",
      Image: "garagem-paleto.png",
      Coords: { x: -280.2, y: 6231.7, z: 31.5 },
    },
    {
      Name: "Garagem Vermelho",
      Image: "garagem-vermelho.png",
      Coords: { x: 214.6, y: -809.4, z: 30.7 },
    },
    {
      Name: "Hospital",
      Image: "hospital.png",
      Coords: { x: 298.4, y: -584.5, z: 43.3 },
    },
  ];

  const send = (Action, Payload) => window.postMessage({ Action, Payload }, "*");

  window.nui = {
    send,
    open: (payload = locations) => send("Open", payload),
    close: () => send("Close"),
  };

  setTimeout(() => {
    window.nui.open();
    console.log(
      [
        "%c[mock] Helpers de teste (window.nui):",
        "  nui.open()                  // abre a interface",
        "  nui.close()                 // fecha a interface",
        "  nui.send('Open', payload)   // evento customizado",
      ].join("\n"),
      "font-weight:bold",
    );
  }, 50);
}
