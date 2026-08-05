// App entry point — change to your deployed app URL
const APP_URL = "https://app.dscondominio.com.br";

const i18n = {
  pt: {
    "nav.features": "Funcionalidades",
    "nav.pricing": "Planos",
    "nav.login": "Acessar",
    "nav.start": "Começar grátis",
    "nav.byDisalvo": "por disalvoIT",
    "nav.privacy": "Privacidade",
    "hero.badge": "Gestão condominial completa",
    "hero.title": "A gestão do seu condomínio, simples e em um só lugar",
    "hero.subtitle": "Boletos, avisos, reservas, documentos e transparência financeira — para síndicos, administradores e moradores.",
    "hero.ctaPrimary": "Comece grátis",
    "hero.ctaSecondary": "Acessar minha conta",
    "features.title": "Tudo o que o condomínio precisa",
    "features.subtitle": "Funcionalidades pensadas para o dia a dia de quem mora e de quem gere.",
    "features.boletos.title": "Boletos",
    "features.boletos.desc": "Acompanhe e pague seus boletos sem sair de casa.",
    "features.comunicados.title": "Comunicados",
    "features.comunicados.desc": "Avisos do síndico e administração sempre à mão.",
    "features.documentos.title": "Documentos",
    "features.documentos.desc": "Centralize atas, balancetes e papéis em um lugar seguro.",
    "features.reservas.title": "Reservas",
    "features.reservas.desc": "Reserve o salão de festas e áreas comuns em poucos cliques.",
    "features.ocorrencias.title": "Ocorrências",
    "features.ocorrencias.desc": "Registre problemas e acompanhe a resolução.",
    "features.enquetes.title": "Enquetes",
    "features.enquetes.desc": "Decisões do condomínio com voto dos moradores.",
    "pricing.title": "Planos para cada etapa",
    "pricing.subtitle": "Comece de graça. Evolua quando o seu condomínio precisar.",
    "cta.title": "Pronto para organizar o seu condomínio?",
    "cta.subtitle": "Crie sua conta em minutos. Sem cartão de crédito.",
    "cta.button": "Começar grátis",
    "footer.copy": "© 2026 DSCondominio. Todos os direitos reservados.",
  },
  en: {
    "nav.features": "Features",
    "nav.pricing": "Plans",
    "nav.login": "Sign in",
    "nav.start": "Get started free",
    "nav.byDisalvo": "by disalvoIT",
    "nav.privacy": "Privacy",
    "hero.badge": "Complete condominium management",
    "hero.title": "Your condominium management, simple and all in one place",
    "hero.subtitle": "Bills, notices, bookings, documents and financial transparency — for syndics, managers and residents.",
    "hero.ctaPrimary": "Get started free",
    "hero.ctaSecondary": "Access my account",
    "features.title": "Everything your condominium needs",
    "features.subtitle": "Features built for daily life of those who live and those who manage.",
    "features.boletos.title": "Bills",
    "features.boletos.desc": "Track and pay your bills without leaving home.",
    "features.comunicados.title": "Notices",
    "features.comunicados.desc": "Syndic and management announcements always at hand.",
    "features.documentos.title": "Documents",
    "features.documentos.desc": "Keep minutes, balance sheets and papers safe in one place.",
    "features.reservas.title": "Bookings",
    "features.reservas.desc": "Book the party hall and common areas in a few clicks.",
    "features.ocorrencias.title": "Issues",
    "features.ocorrencias.desc": "Report problems and track their resolution.",
    "features.enquetes.title": "Polls",
    "features.enquetes.desc": "Condominium decisions with resident voting.",
    "pricing.title": "Plans for every stage",
    "pricing.subtitle": "Start free. Upgrade when your condominium needs it.",
    "cta.title": "Ready to organize your condominium?",
    "cta.subtitle": "Create your account in minutes. No credit card.",
    "cta.button": "Get started free",
    "footer.copy": "© 2026 DSCondominio. All rights reserved.",
  },
};

const featureKeys = ["boletos", "comunicados", "documentos", "reservas", "ocorrencias", "enquetes"];
const featureIcons = { boletos: "🧾", comunicados: "📢", documentos: "📁", reservas: "📅", ocorrencias: "🔧", enquetes: "🗳️" };

function renderFeatures(lang) {
  const grid = document.getElementById("feature-grid");
  grid.innerHTML = featureKeys.map((k) => `
    <div class="p-6 rounded-2xl border border-gray-100 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-800/30">
      <div class="w-11 h-11 grid place-items-center rounded-xl bg-blue-100 dark:bg-blue-900/40 text-2xl">${featureIcons[k]}</div>
      <h3 class="mt-4 font-semibold" data-i18n="features.${k}.title">${i18n[lang]["features." + k + ".title"]}</h3>
      <p class="mt-2 text-sm text-gray-500 dark:text-gray-400" data-i18n="features.${k}.desc">${i18n[lang]["features." + k + ".desc"]}</p>
    </div>`).join("");
}

const CONTACT_EMAIL = "contato@dscondominio.com.br";

function planHref(p) {
  return p.action === "contact" ? "mailto:" + CONTACT_EMAIL : APP_URL + "/register-condominio";
}

let plansData = null;

function renderPlans(lang) {
  const grid = document.getElementById("plan-grid");
  grid.innerHTML = plansData[lang].map((p) => `
    <div class="flex flex-col p-6 rounded-2xl border ${p.featured ? "border-blue-500 ring-2 ring-blue-500/20" : "border-gray-100 dark:border-gray-800"} bg-white dark:bg-gray-800/30">
      <div class="text-2xl">${p.emoji}</div>
      <h3 class="mt-2 font-semibold text-lg">${p.name}</h3>
      <p class="mt-1 text-3xl font-extrabold">${p.price}${p.period ? `<span class="text-base font-medium text-gray-400">${p.period}</span>` : ""}</p>
      ${p.note ? `<p class="mt-3 text-sm text-blue-600 dark:text-blue-400">${p.note}</p>` : ""}
      <ul class="mt-5 space-y-2 text-sm text-gray-600 dark:text-gray-300 flex-1">
        ${p.features.map((f) => `<li>✓ <span>${f}</span></li>`).join("")}
      </ul>
      <a href="${planHref(p)}" class="mt-6 text-center px-4 py-2 rounded-full ${p.featured || p.action === "contact" ? "bg-blue-600 hover:bg-blue-700 text-white" : "border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800"} font-semibold">${p.cta}</a>
    </div>`).join("");
}

function applyStatic(lang) {
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const key = el.getAttribute("data-i18n");
    if (i18n[lang][key] !== undefined) el.textContent = i18n[lang][key];
  });
}

function setLang(lang) {
  localStorage.lang = lang;
  document.documentElement.lang = lang === "pt" ? "pt-BR" : "en";
  applyStatic(lang);
  renderFeatures(lang);
  renderPlans(lang);
  document.getElementById("lang-pt").className = "px-2.5 py-1 rounded-full" + (lang === "pt" ? " bg-white dark:bg-gray-900 shadow" : "");
  document.getElementById("lang-en").className = "px-2.5 py-1 rounded-full" + (lang === "en" ? " bg-white dark:bg-gray-900 shadow" : "");
}

["nav-login", "nav-start", "hero-start", "hero-login", "cta-start"].forEach((id) => {
  const el = document.getElementById(id);
  if (el) el.href = id.includes("login") ? APP_URL + "/signin" : APP_URL + "/register-condominio";
});

document.getElementById("lang-pt").addEventListener("click", () => setLang("pt"));
document.getElementById("lang-en").addEventListener("click", () => setLang("en"));
document.getElementById("theme-toggle").addEventListener("click", () => {
  document.documentElement.classList.toggle("dark");
  localStorage.theme = document.documentElement.classList.contains("dark") ? "dark" : "light";
});

fetch("plans.json")
  .then((r) => r.json())
  .then((data) => {
    plansData = data;
    setLang(localStorage.lang === "en" ? "en" : "pt");
  })
  .catch((e) => console.error("Failed to load plans.json", e));
