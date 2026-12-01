"use client";

import { useEffect, useState } from "react";
import { Download } from "lucide-react";

export default function InstallButton() {
  const [promptEvent, setPromptEvent] = useState(null);
  const [installed, setInstalled] = useState(false);
  const [showHelp, setShowHelp] = useState(false);

  useEffect(() => {
    const display = window.matchMedia("(display-mode: standalone)");
    const updateDisplay = () => setInstalled(display.matches || navigator.standalone === true);
    const onPrompt = (event) => {
      event.preventDefault();
      setPromptEvent(event);
    };
    const onInstalled = () => {
      setInstalled(true);
      setPromptEvent(null);
      setShowHelp(false);
    };

    updateDisplay();
    display.addEventListener("change", updateDisplay);
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      display.removeEventListener("change", updateDisplay);
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  async function install() {
    if (!promptEvent) {
      setShowHelp((visible) => !visible);
      return;
    }

    setPromptEvent(null);
    try {
      await promptEvent.prompt();
    } catch {
      setShowHelp(true);
    }
  }

  if (installed) return null;

  return (
    <>
      <button
        type="button"
        onClick={install}
        aria-expanded={promptEvent ? undefined : showHelp}
        className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-orange-600 px-3 py-2 text-xs font-bold text-white hover:bg-orange-700"
      >
        <Download aria-hidden="true" className="h-4 w-4" />
        Instalar aplicativo
      </button>
      {showHelp && (
        <div role="status" className="w-full rounded-lg border border-orange-400/70 px-3 py-2 text-xs leading-relaxed">
          No Chrome ou Edge, abra o menu do navegador e procure a opção de instalar este site.
          No iPhone ou iPad, abra no Safari e toque em Compartilhar → Adicionar à Tela de Início.
        </div>
      )}
    </>
  );
}
