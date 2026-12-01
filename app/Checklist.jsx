"use client";

import React, { useState, useEffect, useMemo } from "react";
import {
  Sun,
  ShieldCheck,
  Wrench,
  Activity,
  Zap,
  Search,
  Printer,
  Copy,
  Check,
  RotateCcw,
  SunMedium,
  Moon,
  AlertTriangle,
  CheckCircle2,
  Circle,
  MinusCircle,
  FileText,
  ChevronDown,
  ChevronUp,
  ClipboardCheck,
  Sparkles,
  X
} from "lucide-react";

/**
 * Constantes e dados iniciais do checklist técnico de instalação e comissionamento
 * alinhado às boas práticas da ABNT NBR 16274, NR-10 e NR-35.
 */
const STORAGE_KEY = "solar_commissioning_checklist_v1";

const CATEGORIES = [
  {
    id: "1. Segurança e Local",
    title: "1. Segurança e Local",
    subtitle: "NR-10, NR-35, condições climáticas e integridade estrutural",
    iconName: "shield"
  },
  {
    id: "2. Montagem Mecânica e Elétrica",
    title: "2. Montagem Mecânica e Elétrica",
    subtitle: "Fixação, cabos CC/CA, string box, aterramento e inversor",
    iconName: "wrench"
  },
  {
    id: "3. Ensaios Desenergizados",
    title: "3. Ensaios Desenergizados",
    subtitle: "Polaridade, Voc, Isc, continuidade e resistência de isolamento",
    iconName: "activity"
  },
  {
    id: "4. Energização e Entrega",
    title: "4. Energização e Entrega",
    subtitle: "Partida controlada, grandezas em carga, monitoramento e entrega",
    iconName: "zap"
  }
];

const INITIAL_PROJECT_INFO = {
  clientName: "",
  location: "",
  powerKwp: "",
  technicianName: "",
  inspectionDate: ""
};

const INITIAL_ITEMS = [
  // 1. Segurança e Local
  {
    id: "sec-1",
    category: "1. Segurança e Local",
    code: "SEG-01",
    title: "Documentação técnica, PT e condições climáticas conferidas",
    description:
      "Verificar projeto elétrico aprovado, datasheets, análise de risco/PT, NR-10/NR-35 e ausência de chuva, vento forte ou descargas atmosféricas.",
    placeholder: "Ex.: PT #14 ok; tempo seco, vento fraco",
    status: "pending", // "pending" | "ok" | "issue" | "na"
    checked: false,
    notes: ""
  },
  {
    id: "sec-2",
    category: "1. Segurança e Local",
    code: "SEG-02",
    title: "EPIs, linha de vida/ancoragem e isolamento da área inferior",
    description:
      "Capacete com jugular, óculos, calçado de segurança, luvas adequadas, cinto paraquedista com talabarte/trava-quedas e isolamento contra queda de ferramentas.",
    placeholder: "Ex.: Ancoragem validada; área inferior isolada",
    status: "pending",
    checked: false,
    notes: ""
  },
  {
    id: "sec-3",
    category: "1. Segurança e Local",
    code: "SEG-03",
    title: "Integridade da cobertura, capacidade estrutural e rotas seguras",
    description:
      "Avaliar resistência do telhado, identificar telhas frágeis (ex.: fibrocimento) e definir passagens sem pisar em áreas vulneráveis.",
    placeholder: "Ex.: Estrutura metálica íntegra; tábuas de apoio usadas",
    status: "pending",
    checked: false,
    notes: ""
  },

  // 2. Montagem Mecânica e Elétrica
  {
    id: "mec-1",
    category: "2. Montagem Mecânica e Elétrica",
    code: "MON-01",
    title: "Estrutura de fixação, módulos e vedação contra infiltrações",
    description:
      "Conferir fixação mecânica, torque de parafusos, vedação das furações, ventilação sob módulos e ausência de trincas ou sombreamento evitável.",
    placeholder: "Ex.: Torque 14 Nm; vedações aplicadas; sem sombreamento",
    status: "pending",
    checked: false,
    notes: ""
  },
  {
    id: "mec-2",
    category: "2. Montagem Mecânica e Elétrica",
    code: "MON-02",
    title: "Roteamento de cabos CC dedicados e conectores compatíveis",
    description:
      "Usar cabos solares resistentes a UV, evitar cantos vivos ou superfícies quentes, fixar com braçadeiras adequadas e não misturar conectores incompatíveis.",
    placeholder: "Ex.: Cabo solar 6 mm²; conectores originais crimpados",
    status: "pending",
    checked: false,
    notes: ""
  },
  {
    id: "mec-3",
    category: "2. Montagem Mecânica e Elétrica",
    code: "MON-03",
    title: "String box, aterramento, equipotencialização e quadro CA",
    description:
      "Verificar DPS, chaves/fusíveis, prensa-cabos vedados, continuidade de aterramento/equipotencialização, disjuntores CA, torque nos bornes e sinalização.",
    placeholder: "Ex.: DPS CC/CA ok; continuidade terra < 1 Ω",
    status: "pending",
    checked: false,
    notes: ""
  },
  {
    id: "mec-4",
    category: "2. Montagem Mecânica e Elétrica",
    code: "MON-04",
    title: "Instalação do inversor e identificação de circuitos",
    description:
      "Fixar inversor em local abrigado, ventilado e acessível, respeitando folgas mínimas e etiquetas de advertência CC/CA e desligamento.",
    placeholder: "Ex.: Fixado em parede abrigada; etiquetas instaladas",
    status: "pending",
    checked: false,
    notes: ""
  },

  // 3. Ensaios Desenergizados
  {
    id: "ens-1",
    category: "3. Ensaios Desenergizados",
    code: "ENS-01",
    title: "Inspeção visual comparativa com projeto e polaridade das strings",
    description:
      "Confrontar quantidades, modelos e arranjo com o projeto e medir polaridade (+ / −) de cada string com sistema desenergizado antes de conectar ao inversor.",
    placeholder: "Ex.: String 1 e 2 com polaridade correta (+ / -)",
    status: "pending",
    checked: false,
    notes: ""
  },
  {
    id: "ens-2",
    category: "3. Ensaios Desenergizados",
    code: "ENS-02",
    title: "Tensão de circuito aberto (Voc) e corrente de curto-circuito (Isc)",
    description:
      "Registrar Voc e Isc por string e validar coerência entre strings e proximidade com valores esperados para a irradiância e temperatura no momento do ensaio.",
    placeholder: "Ex.: Voc S1: 412 V | S2: 410 V; Isc ~ 11,8 A",
    status: "pending",
    checked: false,
    notes: ""
  },
  {
    id: "ens-3",
    category: "3. Ensaios Desenergizados",
    code: "ENS-03",
    title: "Continuidade elétrica e ensaio de resistência de isolamento CC",
    description:
      "Verificar continuidade dos condutores/aterramento e executar ensaio de isolação CC com megômetro (conforme NBR 16274) para descartar fugas ou umidade.",
    placeholder: "Ex.: Isolação CC > 100 MΩ (500 V / 1000 V)",
    status: "pending",
    checked: false,
    notes: ""
  },

  // 4. Energização e Entrega
  {
    id: "ene-1",
    category: "4. Energização e Entrega",
    code: "ENE-01",
    title: "Sequência de partida controlada e ausência de alarmes",
    description:
      "Energizar proteções conforme procedimento do fabricante, acompanhar inicialização do inversor e verificar ausência de falhas de rede, isolamento ou arco.",
    placeholder: "Ex.: Partida normal em 60 s; sem alarmes ativos",
    status: "pending",
    checked: false,
    notes: ""
  },
  {
    id: "ene-2",
    category: "4. Energização e Entrega",
    code: "ENE-02",
    title: "Medições operacionais CC/CA, monitoramento e orientação ao cliente",
    description:
      "Conferir tensões/correntes em operação, validar app/portal de monitoramento, entregar registro/relatório e orientar cliente sobre operação e desligamento seguro.",
    placeholder: "Ex.: Vca 220 V; portal ativo; cliente orientado",
    status: "pending",
    checked: false,
    notes: ""
  }
];

function createDefaultState(inspectionDate = new Date().toISOString().split("T")[0]) {
  return {
    projectInfo: {
      ...INITIAL_PROJECT_INFO,
      inspectionDate
    },
    items: INITIAL_ITEMS.map((item) => ({ ...item })),
    highContrast: false,
    darkMode: false
  };
}

/**
 * Renderiza ícone técnico por categoria
 */
function CategoryIcon({ name, className = "w-5 h-5" }) {
  switch (name) {
    case "shield":
      return <ShieldCheck className={className} />;
    case "wrench":
      return <Wrench className={className} />;
    case "activity":
      return <Activity className={className} />;
    case "zap":
      return <Zap className={className} />;
    default:
      return <ClipboardCheck className={className} />;
  }
}

/**
 * Componente da logo SENAI HUB ("SENAiHUB - Inovação e Tecnologia")
 * Tenta carregar a imagem anexada `image_07cdaf.png` e possui fallback vetorial idêntico
 * com cores institucionais (#003380 azul marinho e #E85013 laranja) para qualquer ambiente e impressão.
 */
function SenaiHubLogo({ darkMode = false, className = "" }) {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <div
      className={`inline-flex items-center select-none ${className}`}
      aria-label="SENAiHUB - Inovação e Tecnologia"
    >
      {!imgFailed ? (
        <img
          src="image_07cdaf.png"
          alt="SENAiHUB - Inovação e Tecnologia"
          onError={() => setImgFailed(true)}
          className="h-9 sm:h-10 w-auto max-w-[210px] object-contain rounded-md bg-white px-2 py-0.5 shadow-2xs"
        />
      ) : (
        <svg
          viewBox="0 0 260 64"
          className="h-9 sm:h-10 w-auto rounded-md bg-white px-2.5 py-1 shadow-2xs"
          role="img"
          aria-label="SENAiHUB - Inovação e Tecnologia"
        >
          {/* Marca SENAi em azul marinho (#003380) com acento superior do 'i' em laranja (#E85013) */}
          <text
            x="4"
            y="38"
            fill="#003380"
            fontFamily="Arial, Helvetica, sans-serif"
            fontWeight="900"
            fontStyle="italic"
            fontSize="33"
            letterSpacing="-1.2"
          >
            SENAi
          </text>
          {/* Ponta superior inclinada do 'i' em laranja #E85013 */}
          <polygon points="115,9 125,9 120,17 112,17" fill="#E85013" />
          {/* HUB em laranja #E85013 */}
          <text
            x="127"
            y="38"
            fill="#E85013"
            fontFamily="Arial, Helvetica, sans-serif"
            fontWeight="900"
            fontStyle="italic"
            fontSize="33"
            letterSpacing="-1"
          >
            HUB
          </text>
          {/* Subtítulo "Inovação e Tecnologia" */}
          <text
            x="6"
            y="55"
            fill={darkMode ? "#334155" : "#475569"}
            fontFamily="Arial, Helvetica, sans-serif"
            fontWeight="600"
            fontStyle="italic"
            fontSize="12.5"
            letterSpacing="0.3"
          >
            Inovação e Tecnologia
          </text>
        </svg>
      )}
    </div>
  );
}

/**
 * Componente principal da aplicação
 */
function loadSavedState() {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed && Array.isArray(parsed.items) && parsed.projectInfo) {
        // Mescla com itens iniciais caso novos campos existam
        const mergedItems = INITIAL_ITEMS.map((baseItem) => {
          const existing = parsed.items.find((i) => i.id === baseItem.id);
          return existing
            ? {
                ...baseItem,
                ...existing,
                checked:
                  typeof existing.checked === "boolean"
                    ? existing.checked
                    : existing.status === "ok" || existing.status === "na",
                status: existing.status || "pending",
                notes: existing.notes || ""
              }
            : { ...baseItem };
        });

        return {
          projectInfo: {
            ...INITIAL_PROJECT_INFO,
            ...parsed.projectInfo
          },
          items: mergedItems,
          highContrast: Boolean(parsed.highContrast),
          darkMode: Boolean(parsed.darkMode)
        };
      }
    }
  } catch (err) {
    console.error("Erro ao carregar dados do localStorage:", err);
  }
  return createDefaultState();
}

export default function Checklist() {
  const [appState, setAppState] = useState(() => createDefaultState(""));
  const [storageReady, setStorageReady] = useState(false);
  const [saveFailed, setSaveFailed] = useState(false);

  useEffect(() => {
    setAppState(loadSavedState());
    setStorageReady(true);
  }, []);

  const [filterMode, setFilterMode] = useState("all"); // "all" | "pending" | "completed" | "issue"
  const [selectedCategory, setSelectedCategory] = useState("all"); // "all" ou id da categoria
  const [searchQuery, setSearchQuery] = useState("");
  const [collapsedCategories, setCollapsedCategories] = useState({});
  const [showReportModal, setShowReportModal] = useState(false);
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [copiedSummary, setCopiedSummary] = useState(false);
  const [feedbackToast, setFeedbackToast] = useState(null);

  const { projectInfo, items, highContrast, darkMode } = appState;

  // Persiste automaticamente no localStorage a cada alteração
  useEffect(() => {
    if (!storageReady) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(appState));
      setSaveFailed(false);
    } catch (err) {
      setSaveFailed(true);
      console.error("Erro ao salvar no localStorage:", err);
    }
  }, [appState, storageReady]);

  // Exibe notificação temporária não intrusiva (substituindo alert)
  const triggerToast = (message, type = "info") => {
    setFeedbackToast({ message, type });
    window.clearTimeout(window.__toastTimer);
    window.__toastTimer = window.setTimeout(() => {
      setFeedbackToast(null);
    }, 3200);
  };

  // Atualiza campos do cabeçalho da obra/inspeção
  const handleProjectChange = (field, value) => {
    setAppState((prev) => ({
      ...prev,
      projectInfo: {
        ...prev.projectInfo,
        [field]: value
      }
    }));
  };

  // Alterna caixa de seleção do item e sincroniza status quando aplicável
  const handleToggleCheck = (itemId) => {
    setAppState((prev) => ({
      ...prev,
      items: prev.items.map((item) => {
        if (item.id !== itemId) return item;
        const nextChecked = !item.checked;
        let nextStatus = item.status;
        if (nextChecked) {
          // Se marcar concluído e estava pendente ou com pendência, define como "ok" (mantém "na" se já for N.A.)
          if (item.status === "pending" || item.status === "issue") {
            nextStatus = "ok";
          }
        } else {
          // Se desmarcar e estava "ok", volta para "pending"
          if (item.status === "ok") {
            nextStatus = "pending";
          }
        }
        return {
          ...item,
          checked: nextChecked,
          status: nextStatus
        };
      })
    }));
  };

  // Define status rápido do item: "ok" | "issue" | "na" | "pending"
  const handleStatusChange = (itemId, nextStatus) => {
    setAppState((prev) => ({
      ...prev,
      items: prev.items.map((item) => {
        if (item.id !== itemId) return item;
        // Se clicar no mesmo status já ativo (exceto pending), volta para pendente
        const resolvedStatus =
          item.status === nextStatus && nextStatus !== "pending"
            ? "pending"
            : nextStatus;

        const resolvedChecked =
          resolvedStatus === "ok" || resolvedStatus === "na";

        return {
          ...item,
          status: resolvedStatus,
          checked: resolvedChecked
        };
      })
    }));
  };

  // Atualiza observação / medição técnica do item
  const handleNoteChange = (itemId, notes) => {
    setAppState((prev) => ({
      ...prev,
      items: prev.items.map((item) =>
        item.id === itemId ? { ...item, notes } : item
      )
    }));
  };

  // Alterna recolhimento de categoria
  const toggleCategoryCollapse = (catId) => {
    setCollapsedCategories((prev) => ({
      ...prev,
      [catId]: !prev[catId]
    }));
  };

  // Reinicia para nova obra após confirmação explícita no modal
  const handleConfirmReset = () => {
    const freshState = {
      ...createDefaultState(),
      darkMode,
      highContrast
    };
    setAppState(freshState);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(freshState));
    } catch (err) {
      console.error("Erro ao limpar localStorage:", err);
    }
    setFilterMode("all");
    setSelectedCategory("all");
    setSearchQuery("");
    setShowResetConfirm(false);
    triggerToast("Novo checklist iniciado com sucesso.", "success");
  };

  // Estatísticas gerais e por categoria
  const stats = useMemo(() => {
    const total = items.length;
    const completed = items.filter(
      (i) => i.checked || i.status === "ok" || i.status === "na"
    ).length;
    const issues = items.filter((i) => i.status === "issue").length;
    const pending = items.filter(
      (i) => !i.checked && i.status !== "na"
    ).length;
    const percentage = total > 0 ? Math.round((completed / total) * 100) : 0;

    const byCategory = CATEGORIES.map((cat) => {
      const catItems = items.filter((i) => i.category === cat.id);
      const catCompleted = catItems.filter(
        (i) => i.checked || i.status === "ok" || i.status === "na"
      ).length;
      const catIssues = catItems.filter((i) => i.status === "issue").length;
      const catPercent =
        catItems.length > 0
          ? Math.round((catCompleted / catItems.length) * 100)
          : 0;
      return {
        categoryId: cat.id,
        total: catItems.length,
        completed: catCompleted,
        issues: catIssues,
        percent: catPercent
      };
    });

    return { total, completed, issues, pending, percentage, byCategory };
  }, [items]);

  // Filtragem de itens por categoria, status rápido e palavra-chave
  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    return items.filter((item) => {
      if (selectedCategory !== "all" && item.category !== selectedCategory) {
        return false;
      }

      const isDone = item.checked || item.status === "ok" || item.status === "na";
      const hasIssue = item.status === "issue";

      if (filterMode === "completed" && !isDone) return false;
      if (filterMode === "pending" && (isDone || hasIssue)) return false;
      if (filterMode === "issue" && !hasIssue) return false;

      if (q) {
        const haystack = [
          item.code,
          item.title,
          item.description,
          item.notes,
          item.category
        ]
          .join(" ")
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }

      return true;
    });
  }, [items, selectedCategory, filterMode, searchQuery]);

  // Formata data ISO (YYYY-MM-DD) para pt-BR sem deslocamento de fuso
  const formatDateBr = (isoDate) => {
    if (!isoDate) return "Não informada";
    const parts = isoDate.split("-");
    if (parts.length !== 3) return isoDate;
    return `${parts[2]}/${parts[1]}/${parts[0]}`;
  };

  // Gera texto formatado do resumo técnico / relatório de entrega
  const buildFormattedSummary = () => {
    const statusLabel = (item) => {
      if (item.status === "issue") return "[PENDÊNCIA]";
      if (item.status === "na") return "[N/A]";
      if (item.checked || item.status === "ok") return "[OK]";
      return "[PENDENTE]";
    };

    const lines = [
      "==========================================================",
      "RELATÓRIO DE INSTALAÇÃO E COMISSIONAMENTO FOTOVOLTAICO",
      "Referências: ABNT NBR 16274 | NR-10 | NR-35",
      "==========================================================",
      `Cliente / Obra: ${projectInfo.clientName || "Não informado"}`,
      `Local / Endereço: ${projectInfo.location || "Não informado"}`,
      `Potência do Sistema: ${projectInfo.powerKwp ? `${projectInfo.powerKwp} kWp` : "Não informada"}`,
      `Responsável Técnico / Instalador: ${projectInfo.technicianName || "Não informado"}`,
      `Data da Inspeção: ${formatDateBr(projectInfo.inspectionDate)}`,
      `Progresso Geral: ${stats.completed}/${stats.total} (${stats.percentage}%) | Pendências: ${stats.issues}`,
      "----------------------------------------------------------"
    ];

    CATEGORIES.forEach((cat) => {
      const catItems = items.filter((i) => i.category === cat.id);
      const catStat = stats.byCategory.find((s) => s.categoryId === cat.id);
      lines.push(`\n${cat.title.toUpperCase()} (${catStat?.completed ?? 0}/${catStat?.total ?? 0} - ${catStat?.percent ?? 0}%)`);

      catItems.forEach((item) => {
        lines.push(`  ${statusLabel(item)} ${item.code} - ${item.title}`);
        if (item.notes && item.notes.trim()) {
          lines.push(`      Medição / Obs.: ${item.notes.trim()}`);
        }
      });
    });

    const issueItems = items.filter((i) => i.status === "issue");
    lines.push("\n----------------------------------------------------------");
    if (issueItems.length > 0) {
      lines.push("ITENS COM PENDÊNCIA REQUERENDO AÇÃO:");
      issueItems.forEach((it) => {
        lines.push(
          `  • ${it.code} (${it.category}): ${it.title}${it.notes ? ` — Obs.: ${it.notes}` : ""}`
        );
      });
    } else {
      lines.push("PENDÊNCIAS REGISTRADAS: Nenhuma pendência crítica apontada.");
    }
    lines.push("==========================================================");

    return lines.join("\n");
  };

  // Copia resumo formatado para área de transferência
  const handleCopySummary = async () => {
    const text = buildFormattedSummary();
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        const textarea = document.createElement("textarea");
        textarea.value = text;
        textarea.setAttribute("readonly", "");
        textarea.style.position = "absolute";
        textarea.style.left = "-9999px";
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand("copy");
        document.body.removeChild(textarea);
      }
      setCopiedSummary(true);
      triggerToast("Resumo técnico copiado para a área de transferência.", "success");
      window.setTimeout(() => setCopiedSummary(false), 2500);
    } catch (err) {
      console.error("Falha ao copiar resumo:", err);
      triggerToast("Não foi possível copiar automaticamente. Use a visualização do relatório.", "error");
    }
  };

  // Aciona impressão do navegador
  const handlePrint = () => {
    try {
      window.print();
    } catch (err) {
      console.error("Erro ao acionar impressão:", err);
      triggerToast("Não foi possível abrir a janela de impressão.", "error");
    }
  };

  // Tokens visuais adaptativos (Claro / Escuro / Alto Contraste para sol/campo)
  const themeClasses = useMemo(() => {
    if (highContrast) {
      return {
        page: darkMode
          ? "bg-black text-white"
          : "bg-white text-black",
        card: darkMode
          ? "bg-neutral-950 border-2 border-yellow-300 text-white"
          : "bg-white border-2 border-black text-black",
        subtleCard: darkMode
          ? "bg-neutral-900 border-2 border-yellow-300 text-white"
          : "bg-neutral-50 border-2 border-black text-black",
        mutedText: darkMode ? "text-yellow-200" : "text-neutral-800",
        input: darkMode
          ? "bg-black text-yellow-100 border-2 border-yellow-300 focus:ring-2 focus:ring-yellow-400"
          : "bg-white text-black border-2 border-black focus:ring-2 focus:ring-black",
        badgeNeutral: darkMode
          ? "bg-neutral-900 text-yellow-200 border border-yellow-300"
          : "bg-neutral-100 text-black border border-black",
        accentBar: darkMode ? "bg-yellow-400" : "bg-amber-600",
        trackBar: darkMode ? "bg-neutral-800" : "bg-neutral-200"
      };
    }

    if (darkMode) {
      return {
        page: "bg-slate-950 text-slate-100",
        card: "bg-slate-900/95 border border-orange-500 text-slate-100 shadow-sm",
        subtleCard: "bg-slate-800/70 border border-orange-500 text-slate-200",
        mutedText: "text-slate-400",
        input:
          "bg-slate-950 text-slate-100 placeholder-slate-500 border border-slate-700 focus:border-amber-400 focus:outline-none focus:ring-2 focus:ring-amber-400/30",
        badgeNeutral: "bg-slate-800 text-slate-300 border border-slate-700",
        accentBar: "bg-amber-400",
        trackBar: "bg-slate-800"
      };
    }

    return {
      page: "bg-slate-100 text-slate-900",
      card: "bg-white border border-orange-600 text-slate-900 shadow-sm",
      subtleCard: "bg-slate-50 border border-orange-600 text-slate-700",
      mutedText: "text-slate-600",
      input:
        "bg-white text-slate-900 placeholder-slate-400 border border-slate-300 focus:border-amber-600 focus:outline-none focus:ring-2 focus:ring-amber-500/20",
      badgeNeutral: "bg-slate-100 text-slate-700 border border-slate-200",
      accentBar: "bg-amber-500",
      trackBar: "bg-slate-200"
    };
  }, [darkMode, highContrast]);

  const formattedSummaryText = useMemo(
    () => buildFormattedSummary(),
    [projectInfo, items, stats]
  );

  return (
    <div className={`min-h-screen transition-colors duration-150 ${darkMode ? "dark" : ""} ${themeClasses.page}`}>
      {/* Estilos dedicados para impressão limpa (window.print) */}
      <style>{`
        @media print {
          .no-print {
            display: none !important;
          }
          body {
            background: #ffffff !important;
            color: #0f172a !important;
          }
          .print-only-report {
            display: block !important;
            box-shadow: none !important;
            border: none !important;
            padding: 0 !important;
            margin: 0 !important;
          }
          .print-break-inside-avoid {
            break-inside: avoid;
            page-break-inside: avoid;
          }
        }
        @media screen {
          .print-only-report {
            display: none;
          }
        }
      `}</style>

      {/* Toast discreto de feedback */}
      {feedbackToast && (
        <div
          role="status"
          aria-live="polite"
          className={`no-print fixed bottom-4 right-4 z-50 flex items-center gap-2.5 rounded-xl px-4 py-3 text-sm font-semibold shadow-lg transition-all ${
            feedbackToast.type === "error"
              ? "bg-red-600 text-white"
              : feedbackToast.type === "success"
              ? "bg-emerald-700 text-white"
              : "bg-slate-900 text-white border border-slate-700"
          }`}
        >
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{feedbackToast.message}</span>
        </div>
      )}

      {/* Cabeçalho Superior Fixo / Campo */}
      <header
        className={`no-print relative z-30 border-b backdrop-blur-md ${
          darkMode
            ? "bg-slate-950/95 border-slate-800"
            : highContrast
            ? "bg-white border-b-2 border-black"
            : "bg-white/95 border-slate-200"
        }`}
      >
        <div className="mx-auto max-w-6xl px-4 py-3 sm:px-6">
          {/* Topo do cabeçalho com a logo do SENAI HUB */}
          <div className="mb-2.5 flex items-center justify-between border-b border-slate-200/70 pb-2 dark:border-slate-800/80">
            <SenaiHubLogo darkMode={darkMode} />
            <span className={`text-[11px] font-semibold uppercase tracking-wider ${themeClasses.mutedText}`}>
              Área de Energia • Solar Fotovoltaico
            </span>
          </div>

          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            {/* Título e norma de referência */}
            <div className="flex items-start gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber-500 text-slate-950 shadow-sm">
                <Sun className="h-6 w-6 stroke-[2.4]" />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-xl font-bold tracking-tight sm:text-3xl">
                    Instalação e comissionamento fotovoltaico
                  </h1>
                </div>
                <p className={`text-xs sm:text-sm ${themeClasses.mutedText}`}>
                  Uso em campo • Segurança NR-10 / NR-35 • Qualidade e ensaios ABNT NBR 16274
                </p>
              </div>
            </div>

            {/* Controles rápidos de exibição, relatório e nova obra */}
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  setAppState((prev) => ({ ...prev, darkMode: !prev.darkMode }))
                }
                title="Alternar modo claro / escuro"
                className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition ${themeClasses.badgeNeutral} hover:opacity-90`}
              >
                {darkMode ? (
                  <>
                    <SunMedium className="h-4 w-4 text-amber-400" />
                    <span>Claro</span>
                  </>
                ) : (
                  <>
                    <Moon className="h-4 w-4" />
                    <span>Escuro</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() =>
                  setAppState((prev) => ({
                    ...prev,
                    highContrast: !prev.highContrast
                  }))
                }
                title="Alto contraste para leitura sob luz solar direta"
                className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition ${
                  highContrast
                    ? "bg-amber-400 text-slate-950 ring-2 ring-amber-600"
                    : `${themeClasses.badgeNeutral} hover:opacity-90`
                }`}
              >
                <Sparkles className="h-4 w-4" />
                <span>Alto Contraste</span>
              </button>

              <button
                type="button"
                onClick={() => setShowReportModal(true)}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-amber-500 px-3.5 py-2 text-xs font-bold text-slate-950 shadow-sm transition hover:bg-amber-400"
              >
                <FileText className="h-4 w-4" />
                <span>Relatório / Resumo</span>
              </button>

              <button
                type="button"
                onClick={() => setShowResetConfirm(true)}
                className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition ${
                  darkMode
                    ? "bg-red-950/60 text-red-300 border border-red-800/70 hover:bg-red-900/70"
                    : "bg-red-50 text-red-700 border border-red-200 hover:bg-red-100"
                }`}
              >
                <RotateCcw className="h-4 w-4" />
                <span>Nova Obra</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      <nav aria-label="Seções do checklist" className={`no-print sticky top-0 z-20 border-b backdrop-blur-md ${themeClasses.card}`}>
        <div className="mx-auto flex max-w-6xl gap-1 px-2 py-1 sm:gap-4 sm:px-6">
          <a className="section-link" href="#obra">Dados da obra</a>
          <a className="section-link" href="#progresso">Progresso</a>
          <a className="section-link" href="#inspecao">Itens de inspeção</a>
          <span className="ml-auto hidden self-center text-xs font-semibold sm:block">
            {stats.completed}/{stats.total} concluídos
          </span>
        </div>
      </nav>
      {/* Conteúdo Principal Interativo */}
      <main className="no-print mx-auto max-w-6xl space-y-5 px-4 py-5 sm:px-6">
        {/* 1. Cabeçalho Editável da Obra / Inspeção */}
        <section
          id="obra"
          aria-label="Dados da Obra e Inspeção"
          className={`rounded-2xl p-4 sm:p-5 ${themeClasses.card}`}
        >
          <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">
              Dados da Obra e Inspeção
            </h2>
            <span role="status" className={`text-xs ${themeClasses.mutedText}`}>
              {!storageReady ? "Carregando dados locais…" : saveFailed ? "Falha ao salvar neste navegador" : "Salvo neste navegador"}
            </span>
          </div>

          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-5">
            <div className="sm:col-span-2 lg:col-span-2">
              <label
                htmlFor="clientName"
                className="mb-1 block text-xs font-semibold"
              >
                Cliente / Obra
              </label>
              <input
                id="clientName"
                type="text"
                value={projectInfo.clientName}
                onChange={(e) => handleProjectChange("clientName", e.target.value)}
                placeholder="Ex.: Residência João Silva / Galpão Norte"
                className={`w-full min-h-[42px] rounded-xl px-3 py-2 text-sm ${themeClasses.input}`}
              />
            </div>

            <div className="sm:col-span-2 lg:col-span-2">
              <label
                htmlFor="location"
                className="mb-1 block text-xs font-semibold"
              >
                Local / Endereço
              </label>
              <input
                id="location"
                type="text"
                value={projectInfo.location}
                onChange={(e) => handleProjectChange("location", e.target.value)}
                placeholder="Ex.: Rua das Palmeiras, 120 - Centro"
                className={`w-full min-h-[42px] rounded-xl px-3 py-2 text-sm ${themeClasses.input}`}
              />
            </div>

            <div>
              <label
                htmlFor="powerKwp"
                className="mb-1 block text-xs font-semibold"
              >
                Potência (kWp)
              </label>
              <input
                id="powerKwp"
                type="text"
                inputMode="decimal"
                value={projectInfo.powerKwp}
                onChange={(e) => handleProjectChange("powerKwp", e.target.value)}
                placeholder="Ex.: 8,80"
                className={`w-full min-h-[42px] rounded-xl px-3 py-2 text-sm ${themeClasses.input}`}
              />
            </div>

            <div className="sm:col-span-1 lg:col-span-3">
              <label
                htmlFor="technicianName"
                className="mb-1 block text-xs font-semibold"
              >
                Responsável Técnico / Instalador
              </label>
              <input
                id="technicianName"
                type="text"
                value={projectInfo.technicianName}
                onChange={(e) =>
                  handleProjectChange("technicianName", e.target.value)
                }
                placeholder="Ex.: Carlos Eduardo - Técnico / CFT ou CREA"
                className={`w-full min-h-[42px] rounded-xl px-3 py-2 text-sm ${themeClasses.input}`}
              />
            </div>

            <div className="sm:col-span-1 lg:col-span-2">
              <label
                htmlFor="inspectionDate"
                className="mb-1 block text-xs font-semibold"
              >
                Data da Inspeção
              </label>
              <input
                id="inspectionDate"
                type="date"
                value={projectInfo.inspectionDate}
                onChange={(e) =>
                  handleProjectChange("inspectionDate", e.target.value)
                }
                className={`w-full min-h-[42px] rounded-xl px-3 py-2 text-sm ${themeClasses.input}`}
              />
            </div>
          </div>
        </section>

        {/* 2. Painel de Progresso Geral e por Categoria */}
        <section
          id="progresso"
          aria-label="Progresso do Comissionamento"
          className={`rounded-2xl p-4 sm:p-5 ${themeClasses.card}`}
        >
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">
                Progresso Geral da Obra
              </span>
              <div className="mt-1 flex items-baseline gap-3">
                <span className="text-3xl font-extrabold tracking-tight">
                  {stats.percentage}%
                </span>
                <span className={`text-sm font-medium ${themeClasses.mutedText}`}>
                  {stats.completed} de {stats.total} itens concluídos
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
              <span
                className={`inline-flex items-center gap-1 rounded-full px-3 py-1.5 ${
                  darkMode
                    ? "bg-slate-800 text-slate-200"
                    : "bg-slate-100 text-slate-700"
                }`}
              >
                <Circle className="h-3.5 w-3.5 text-slate-400" />
                Pendentes: {stats.pending}
              </span>
              <span
                className={`inline-flex items-center gap-1 rounded-full px-3 py-1.5 ${
                  stats.issues > 0
                    ? darkMode
                      ? "bg-red-950 text-red-300 border border-red-800"
                      : "bg-red-50 text-red-700 border border-red-200"
                    : darkMode
                    ? "bg-emerald-950/60 text-emerald-300 border border-emerald-800/60"
                    : "bg-emerald-50 text-emerald-700 border border-emerald-200"
                }`}
              >
                <AlertTriangle className="h-3.5 w-3.5" />
                Pendências: {stats.issues}
              </span>
            </div>
          </div>

          {/* Barra de progresso geral */}
          <div
            className={`mt-3 h-3.5 w-full overflow-hidden rounded-full ${themeClasses.trackBar}`}
            role="progressbar"
            aria-valuenow={stats.percentage}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Progresso geral concluído"
          >
            <div
              className={`h-full rounded-full transition-all duration-300 ${
                stats.issues > 0 && stats.percentage < 100
                  ? "bg-amber-500"
                  : "bg-emerald-600"
              }`}
              style={{ width: `${stats.percentage}%` }}
            />
          </div>

          {/* Barras de progresso por categoria */}
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {CATEGORIES.map((cat) => {
              const cStat = stats.byCategory.find(
                (s) => s.categoryId === cat.id
              ) || { completed: 0, total: 0, percent: 0, issues: 0 };
              const isSelected = selectedCategory === cat.id;

              return (
                <button
                  key={cat.id}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() =>
                    setSelectedCategory((prev) =>
                      prev === cat.id ? "all" : cat.id
                    )
                  }
                  className={`text-left rounded-xl p-3 transition ${
                    isSelected
                      ? "ring-2 ring-amber-500 " + themeClasses.subtleCard
                      : themeClasses.subtleCard + " hover:border-orange-400"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate text-xs font-bold">
                      {cat.title}
                    </span>
                    <span className="text-xs font-extrabold text-amber-600 dark:text-amber-400">
                      {cStat.percent}%
                    </span>
                  </div>
                  <div
                    className={`mt-2 h-2 w-full overflow-hidden rounded-full ${themeClasses.trackBar}`}
                  >
                    <div
                      className="h-full rounded-full bg-amber-500 transition-all duration-300"
                      style={{ width: `${cStat.percent}%` }}
                    />
                  </div>
                  <div className={`mt-1.5 flex items-center justify-between text-[11px] ${themeClasses.mutedText}`}>
                    <span>
                      {cStat.completed}/{cStat.total} itens
                    </span>
                    {cStat.issues > 0 && (
                      <span className="font-bold text-red-600 dark:text-red-400">
                        {cStat.issues} pend.
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* 3. Barra de Filtros Rápidos, Categoria e Busca */}
        <section
          id="inspecao"
          aria-label="Filtros e Busca"
          className={`rounded-2xl p-4 sm:p-5 ${themeClasses.card}`}
        >
          <div className="flex flex-col gap-3.5 lg:flex-row lg:items-center lg:justify-between">
            {/* Filtros rápidos de status */}
            <div className="flex flex-wrap gap-2" role="group" aria-label="Filtrar por status">
              {[
                { key: "all", label: `Todos (${items.length})` },
                { key: "pending", label: `Pendentes (${stats.pending})` },
                { key: "completed", label: `Concluídos (${stats.completed})` },
                { key: "issue", label: `Com Pendência (${stats.issues})` }
              ].map((f) => {
                const active = filterMode === f.key;
                return (
                  <button
                    key={f.key}
                    type="button"
                    onClick={() => setFilterMode(f.key)}
                    className={`min-h-[40px] rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                      active
                        ? "bg-amber-500 text-slate-950 shadow-sm"
                        : `${themeClasses.badgeNeutral} hover:opacity-90`
                    }`}
                  >
                    {f.label}
                  </button>
                );
              })}
            </div>

            {/* Filtro de categoria + Busca por palavra-chave */}
            <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
              <select
                aria-label="Filtrar por categoria"
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className={`min-h-[42px] rounded-xl px-3 py-2 text-sm font-medium ${themeClasses.input}`}
              >
                <option value="all">Todas as categorias</option>
                {CATEGORIES.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.title}
                  </option>
                ))}
              </select>

              <div className="relative flex-1 sm:w-64">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Buscar Voc, DPS, terra, cabo..."
                  aria-label="Buscar por palavra-chave"
                  className={`w-full min-h-[42px] rounded-xl pl-9 pr-8 py-2 text-sm ${themeClasses.input}`}
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    aria-label="Limpar busca"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>
          </div>

          {(filterMode !== "all" || selectedCategory !== "all" || searchQuery) && (
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200/70 pt-3 text-xs dark:border-slate-800">
              <span className={themeClasses.mutedText}>
                Exibindo <strong>{filteredItems.length}</strong>{" "}
                {filteredItems.length === 1 ? "item" : "itens"} conforme os filtros ativos.
              </span>
              <button
                type="button"
                onClick={() => {
                  setFilterMode("all");
                  setSelectedCategory("all");
                  setSearchQuery("");
                }}
                className="font-bold text-amber-600 hover:underline dark:text-amber-400"
              >
                Limpar todos os filtros
              </button>
            </div>
          )}
        </section>

        {/* 4. Listagem Organizada por Categorias */}
        {filteredItems.length === 0 ? (
          <div className={`rounded-2xl p-8 text-center ${themeClasses.card}`}>
            <p className="text-base font-bold">
              Nenhum item encontrado com os filtros atuais.
            </p>
            <p className={`mt-1 text-sm ${themeClasses.mutedText}`}>
              Tente alterar o filtro de status, a categoria ou o termo de busca.
            </p>
            <button
              type="button"
              onClick={() => {
                setFilterMode("all");
                setSelectedCategory("all");
                setSearchQuery("");
              }}
              className="mt-4 inline-flex min-h-[42px] items-center justify-center rounded-xl bg-amber-500 px-4 py-2 text-sm font-bold text-slate-950 hover:bg-amber-400"
            >
              Mostrar todos os itens
            </button>
          </div>
        ) : (
          <div className="space-y-5">
            {CATEGORIES.map((category) => {
              const catItems = filteredItems.filter(
                (i) => i.category === category.id
              );
              if (catItems.length === 0) return null;

              const catStat = stats.byCategory.find(
                (s) => s.categoryId === category.id
              ) || { completed: 0, total: 0, percent: 0 };
              const isCollapsed = Boolean(collapsedCategories[category.id]);

              return (
                <section
                  key={category.id}
                  aria-label={category.title}
                  className={`overflow-hidden rounded-2xl ${themeClasses.card}`}
                >
                  {/* Cabeçalho da Categoria */}
                  <div
                    className={`flex items-center justify-between gap-3 border-b px-4 py-3.5 sm:px-5 ${
                      darkMode ? "border-slate-800" : "border-slate-200/80"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => toggleCategoryCollapse(category.id)}
                      className="flex flex-1 items-center gap-3 text-left"
                    >
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-400">
                        <CategoryIcon name={category.iconName} className="h-5 w-5" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h2 className="text-base font-bold sm:text-lg">
                            {category.title}
                          </h2>
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${themeClasses.badgeNeutral}`}
                          >
                            {catStat.completed}/{catStat.total} ({catStat.percent}%)
                          </span>
                        </div>
                        <p className={`truncate text-xs sm:text-sm ${themeClasses.mutedText}`}>
                          {category.subtitle}
                        </p>
                      </div>
                      <span className="ml-2 shrink-0 p-1">
                        {isCollapsed ? (
                          <ChevronDown className="h-5 w-5" />
                        ) : (
                          <ChevronUp className="h-5 w-5" />
                        )}
                      </span>
                    </button>
                  </div>

                  {/* Itens da Categoria */}
                  {!isCollapsed && (
                    <div
                      className={`divide-y ${
                        darkMode ? "divide-slate-800" : "divide-slate-200/80"
                      }`}
                    >
                      {catItems.map((item) => {
                        const isDone =
                          item.checked ||
                          item.status === "ok" ||
                          item.status === "na";
                        const isIssue = item.status === "issue";

                        return (
                          <div
                            key={item.id}
                            className={`p-4 transition sm:p-5 ${
                              isIssue
                                ? darkMode
                                  ? "bg-red-950/20"
                                  : "bg-red-50/50"
                                : isDone
                                ? darkMode
                                  ? "bg-emerald-950/10"
                                  : "bg-emerald-50/25"
                                : ""
                            }`}
                          >
                            <div className="flex flex-col gap-3.5 md:flex-row md:items-start md:justify-between">
                              {/* Checkbox + Título + Descrição Técnica */}
                              <div className="flex flex-1 items-start gap-3.5">
                                <input
                                  id={`check-${item.id}`}
                                  type="checkbox"
                                  checked={Boolean(item.checked)}
                                  onChange={() => handleToggleCheck(item.id)}
                                  className="mt-1 h-6 w-6 shrink-0 cursor-pointer rounded-md border-2 border-slate-400 accent-emerald-600"
                                />

                                <div className="min-w-0 flex-1">
                                  <div className="flex flex-wrap items-center gap-2">
                                    <span
                                      className={`rounded-md px-2 py-0.5 font-mono text-xs font-bold ${themeClasses.badgeNeutral}`}
                                    >
                                      {item.code}
                                    </span>
                                    <label
                                      htmlFor={`check-${item.id}`}
                                      className={`cursor-pointer text-sm font-bold sm:text-base ${
                                        item.status === "ok" && item.checked
                                          ? "line-through decoration-emerald-600/70 opacity-85"
                                          : ""
                                      }`}
                                    >
                                      {item.title}
                                    </label>
                                  </div>

                                  <p
                                    className={`mt-1 text-xs leading-relaxed sm:text-sm ${themeClasses.mutedText}`}
                                  >
                                    {item.description}
                                  </p>
                                </div>
                              </div>

                              {/* Seletores rápidos de status: OK / Pendência / N.A. */}
                              <div
                                className="flex shrink-0 flex-wrap items-center gap-1.5 pl-9 md:pl-0"
                                role="group"
                                aria-label={`Status do item ${item.code}`}
                              >
                                <button
                                  type="button"
                                  onClick={() => handleStatusChange(item.id, "ok")}
                                  className={`inline-flex min-h-[38px] items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-bold transition ${
                                    item.status === "ok"
                                      ? "bg-emerald-600 text-white shadow-sm"
                                      : `${themeClasses.badgeNeutral} hover:border-emerald-500`
                                  }`}
                                >
                                  <CheckCircle2 className="h-3.5 w-3.5" />
                                  <span>OK</span>
                                </button>

                                <button
                                  type="button"
                                  onClick={() =>
                                    handleStatusChange(item.id, "issue")
                                  }
                                  className={`inline-flex min-h-[38px] items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-bold transition ${
                                    item.status === "issue"
                                      ? "bg-red-600 text-white shadow-sm"
                                      : `${themeClasses.badgeNeutral} hover:border-red-500`
                                  }`}
                                >
                                  <AlertTriangle className="h-3.5 w-3.5" />
                                  <span>Pendência</span>
                                </button>

                                <button
                                  type="button"
                                  onClick={() => handleStatusChange(item.id, "na")}
                                  className={`inline-flex min-h-[38px] items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-bold transition ${
                                    item.status === "na"
                                      ? "bg-slate-600 text-white shadow-sm"
                                      : `${themeClasses.badgeNeutral} hover:border-slate-500`
                                  }`}
                                >
                                  <MinusCircle className="h-3.5 w-3.5" />
                                  <span>N.A.</span>
                                </button>
                              </div>
                            </div>

                            {/* Campo opcional de medição / observação técnica */}
                            <div className="mt-3 pl-9 sm:pl-10">
                              <label
                                htmlFor={`note-${item.id}`}
                                className="sr-only"
                              >
                                Medição ou observação para {item.code}
                              </label>
                              <input
                                id={`note-${item.id}`}
                                type="text"
                                value={item.notes}
                                onChange={(e) =>
                                  handleNoteChange(item.id, e.target.value)
                                }
                                placeholder={item.placeholder}
                                className={`w-full min-h-[40px] rounded-xl px-3 py-1.5 text-xs sm:text-sm ${themeClasses.input}`}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </section>
              );
            })}
          </div>
        )}

        {/* Rodapé de Ações Rápidas de Entrega */}
        <section
          aria-label="Ações de Relatório e Entrega"
          className={`flex flex-col items-stretch justify-between gap-3 rounded-2xl p-4 sm:flex-row sm:items-center sm:p-5 ${themeClasses.card}`}
        >
          <div>
            <h2 className="text-sm font-bold">
              Resumo Técnico de Comissionamento e Entrega
            </h2>
            <p className={`text-xs sm:text-sm ${themeClasses.mutedText}`}>
              Gere visualização para impressão/PDF ou copie o relatório formatado para envio ao cliente ou equipe.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleCopySummary}
              className={`inline-flex min-h-[42px] items-center justify-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition sm:text-sm ${themeClasses.badgeNeutral} hover:opacity-90`}
            >
              {copiedSummary ? (
                <>
                  <Check className="h-4 w-4 text-emerald-600" />
                  <span>Copiado!</span>
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4" />
                  <span>Copiar Resumo</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => setShowReportModal(true)}
              className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-xl bg-amber-500 px-4 py-2 text-xs font-bold text-slate-950 shadow-sm transition hover:bg-amber-400 sm:text-sm"
            >
              <Printer className="h-4 w-4" />
              <span>Relatório e Impressão</span>
            </button>
          </div>
        </section>

        {/* Rodapé institucional da aplicação */}
        <footer
          aria-label="Créditos Institucionais"
          className={`rounded-2xl px-4 py-3.5 text-center text-xs font-semibold sm:px-5 sm:text-sm ${themeClasses.subtleCard}`}
        >
          Coordenação da Área de Energia - Joelson Mendes
        </footer>
      </main>

      {/* Modal de Resumo Técnico / Visualização Imprimível */}
      {showReportModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="report-modal-title"
          className="no-print fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-xs"
        >
          <div
            className={`flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl shadow-2xl ${themeClasses.card}`}
          >
            <div
              className={`flex items-center justify-between border-b px-5 py-4 ${
                darkMode ? "border-slate-800" : "border-slate-200"
              }`}
            >
              <div>
                <h2 id="report-modal-title" className="text-lg font-bold">
                  Resumo Técnico de Comissionamento
                </h2>
                <p className={`text-xs ${themeClasses.mutedText}`}>
                  Confira os dados antes de imprimir ou copiar o texto formatado
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowReportModal(false)}
                aria-label="Fechar janela de relatório"
                className={`rounded-lg p-2 ${themeClasses.badgeNeutral}`}
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5">
              <pre
                className={`whitespace-pre-wrap rounded-xl p-4 font-mono text-xs leading-relaxed sm:text-sm ${
                  darkMode
                    ? "bg-slate-950 text-slate-200 border border-slate-800"
                    : "bg-slate-50 text-slate-800 border border-slate-200"
                }`}
              >
                {formattedSummaryText}
              </pre>
            </div>

            <div
              className={`flex flex-wrap items-center justify-end gap-2.5 border-t px-5 py-3.5 ${
                darkMode ? "border-slate-800" : "border-slate-200"
              }`}
            >
              <button
                type="button"
                onClick={handleCopySummary}
                className={`inline-flex min-h-[42px] items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold sm:text-sm ${themeClasses.badgeNeutral}`}
              >
                {copiedSummary ? (
                  <>
                    <Check className="h-4 w-4 text-emerald-600" />
                    <span>Resumo Copiado</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4" />
                    <span>Copiar Texto</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handlePrint}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-amber-500 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-amber-400 sm:text-sm"
              >
                <Printer className="h-4 w-4" />
                <span>Imprimir / Salvar PDF</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal de Confirmação para Nova Obra / Reiniciar */}
      {showResetConfirm && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="reset-modal-title"
          className="no-print fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-xs"
        >
          <div className={`w-full max-w-md rounded-2xl p-5 shadow-2xl ${themeClasses.card}`}>
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300">
                <AlertTriangle className="h-5 w-5" />
              </div>
              <div>
                <h2 id="reset-modal-title" className="text-base font-bold">
                  Iniciar Nova Obra e Limpar Checklist?
                </h2>
                <p className={`mt-1 text-xs leading-relaxed sm:text-sm ${themeClasses.mutedText}`}>
                  Esta ação apagará os dados da obra atual, marcações de status e medições salvas neste dispositivo. Se precisar guardar o registro, exporte ou imprima o resumo antes.
                </p>
              </div>
            </div>

            <div className="mt-5 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setShowResetConfirm(false)}
                className={`min-h-[40px] rounded-xl px-4 py-2 text-xs font-bold sm:text-sm ${themeClasses.badgeNeutral}`}
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleConfirmReset}
                className="min-h-[40px] rounded-xl bg-red-600 px-4 py-2 text-xs font-bold text-white hover:bg-red-700 sm:text-sm"
              >
                Sim, reiniciar obra
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Layout Estruturado Exclusivo para Impressão (window.print) */}
      <div className="print-only-report mx-auto max-w-4xl bg-white p-6 text-slate-900">
        <div className="flex items-center justify-between gap-4 border-b-2 border-slate-900 pb-4">
          <div>
            <h1 className="text-xl font-extrabold">
              Checklist Prático: Instalação e Comissionamento Fotovoltaico
            </h1>
            <p className="text-xs text-slate-600">
              Boas práticas de segurança (NR-10 / NR-35), qualidade de execução e ensaios (ABNT NBR 16274)
            </p>
          </div>
          <SenaiHubLogo darkMode={false} />
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3 rounded-lg border border-slate-300 p-3 text-xs">
          <div>
            <strong>Cliente / Obra:</strong> {projectInfo.clientName || "—"}
          </div>
          <div>
            <strong>Data da Inspeção:</strong> {formatDateBr(projectInfo.inspectionDate)}
          </div>
          <div>
            <strong>Local / Endereço:</strong> {projectInfo.location || "—"}
          </div>
          <div>
            <strong>Potência:</strong> {projectInfo.powerKwp ? `${projectInfo.powerKwp} kWp` : "—"}
          </div>
          <div className="col-span-2">
            <strong>Responsável Técnico / Instalador:</strong>{" "}
            {projectInfo.technicianName || "—"}
          </div>
          <div className="col-span-2">
            <strong>Resumo de Execução:</strong> {stats.completed}/{stats.total} itens concluídos (
            {stats.percentage}%) • Pendências: {stats.issues}
          </div>
        </div>

        <div className="mt-5 space-y-4">
          {CATEGORIES.map((cat) => {
            const catItems = items.filter((i) => i.category === cat.id);
            return (
              <div key={cat.id} className="print-break-inside-avoid">
                <h2 className="border-b border-slate-300 pb-1 text-sm font-bold text-slate-900">
                  {cat.title}
                </h2>
                <table className="mt-1.5 w-full border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 text-left text-slate-600">
                      <th className="py-1 pr-2">Código</th>
                      <th className="py-1 pr-2">Item de Verificação</th>
                      <th className="py-1 pr-2">Status</th>
                      <th className="py-1">Medição / Observação</th>
                    </tr>
                  </thead>
                  <tbody>
                    {catItems.map((it) => {
                      const st =
                        it.status === "issue"
                          ? "PENDÊNCIA"
                          : it.status === "na"
                          ? "N/A"
                          : it.checked || it.status === "ok"
                          ? "OK"
                          : "PENDENTE";
                      return (
                        <tr key={it.id} className="border-b border-slate-100 align-top">
                          <td className="py-1.5 pr-2 font-mono font-semibold">{it.code}</td>
                          <td className="py-1.5 pr-2">{it.title}</td>
                          <td className="py-1.5 pr-2 font-bold">{st}</td>
                          <td className="py-1.5">{it.notes || "—"}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            );
          })}
        </div>

        <div className="mt-6 border-t border-slate-300 pt-3 text-center text-xs font-semibold text-slate-700">
          Coordenação da Área de Energia - Joelson Mendes
        </div>
      </div>
    </div>
  );
}