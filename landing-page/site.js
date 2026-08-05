const CONTACT_EMAIL = "contato@disalvoit.com.br";
const WHATSAPP = "5511994151561";

const i18n = {
  pt: {
    "nav.services": "Serviços",
    "nav.process": "Como trabalhamos",
    "nav.about": "Quem somos",
    "nav.contact": "Fale conosco",
    "nav.privacy": "Privacidade",
    "hero.badge": "Desenvolvimento de software sob encomenda",
    "hero.titleLead": "O software que a sua empresa precisa, com",
    "hero.subtitle": "Sistemas web, aplicativos mobile, e-commerce, manutenção e consultoria. Do primeiro rascunho ao sistema em produção.",
    "hero.ctaPrimary": "Solicitar orçamento",
    "hero.ctaSecondary": "Conheça o DSCondominio",
    "services.title": "O que fazemos",
    "services.subtitle": "Projeto novo ou sistema legado — assumimos as duas pontas.",
    "services.web.title": "Web",
    "services.web.desc": "Sistemas e sites 100% responsivos, compatíveis com os principais navegadores e prontos para escalar.",
    "services.mobile.title": "Mobile",
    "services.mobile.desc": "Aplicativos Android e iOS com layout moderno, amigável e publicação nas lojas.",
    "services.ecommerce.title": "E-commerce",
    "services.ecommerce.desc": "Lojas virtuais de qualquer porte, com integração de frete, meios de pagamento e ERP.",
    "services.manutencao.title": "Manutenção",
    "services.manutencao.desc": "Correções, novas features e modernização de sistemas que já estão rodando.",
    "services.integracoes.title": "Integrações & APIs",
    "services.integracoes.desc": "Conectamos seus sistemas a gateways de pagamento, ERPs e serviços externos.",
    "services.consultoria.title": "Consultoria",
    "services.consultoria.desc": "Arquitetura, escolha de stack e revisão técnica antes de você gastar com o caminho errado.",
    "process.title": "Como trabalhamos",
    "process.subtitle": "Escopo claro, prazo combinado e comunicação direta com quem escreve o código.",
    "process.1.title": "Conversa",
    "process.1.desc": "Entendemos o problema antes de falar em tecnologia.",
    "process.2.title": "Proposta",
    "process.2.desc": "Escopo, prazo e preço fechado, por escrito.",
    "process.3.title": "Desenvolvimento",
    "process.3.desc": "Entregas parciais para você acompanhar de perto.",
    "process.4.title": "Entrega & suporte",
    "process.4.desc": "Publicação, treinamento e manutenção contínua.",
    "about.title": "Quem somos",
    "about.body": "A disalvoIT é uma casa de desenvolvimento enxuta: times pequenos, contato direto com o desenvolvedor e entrega contínua. Sem camadas de intermediários e sem surpresa no orçamento.",
    "values.agilidade.title": "Agilidade",
    "values.agilidade.desc": "Ciclos curtos e entregas frequentes, do protótipo à produção.",
    "values.preco.title": "Preço justo",
    "values.preco.desc": "Orçamento transparente, sem custos escondidos no meio do caminho.",
    "values.confianca.title": "Confiabilidade",
    "values.confianca.desc": "Código testado, documentado e mantido depois da entrega.",
    "contact.title": "Nos envie uma mensagem",
    "contact.subtitle": "Conte o que você precisa. Respondemos o mais rápido possível.",
    "contact.whatsapp": "WhatsApp",
    "footer.copy": "© 2026 disalvoIT. Todos os direitos reservados.",
  },
  en: {
    "nav.services": "Services",
    "nav.process": "How we work",
    "nav.about": "About us",
    "nav.contact": "Get in touch",
    "nav.privacy": "Privacy",
    "hero.badge": "Custom software development",
    "hero.titleLead": "The software your business needs, with",
    "hero.subtitle": "Web systems, mobile apps, e-commerce, maintenance and consulting. From the first sketch to production.",
    "hero.ctaPrimary": "Request a quote",
    "hero.ctaSecondary": "Explore DSCondominio",
    "services.title": "What we do",
    "services.subtitle": "Greenfield project or legacy system — we handle both ends.",
    "services.web.title": "Web",
    "services.web.desc": "Fully responsive systems and sites, cross-browser and ready to scale.",
    "services.mobile.title": "Mobile",
    "services.mobile.desc": "Android and iOS apps with a modern, friendly layout and store publishing.",
    "services.ecommerce.title": "E-commerce",
    "services.ecommerce.desc": "Online stores of any size, with shipping, payment and ERP integrations.",
    "services.manutencao.title": "Maintenance",
    "services.manutencao.desc": "Fixes, new features and modernization of systems already running.",
    "services.integracoes.title": "Integrations & APIs",
    "services.integracoes.desc": "We connect your systems to payment gateways, ERPs and external services.",
    "services.consultoria.title": "Consulting",
    "services.consultoria.desc": "Architecture, stack choice and technical review before you pay for the wrong path.",
    "process.title": "How we work",
    "process.subtitle": "Clear scope, agreed deadline and direct contact with whoever writes the code.",
    "process.1.title": "Conversation",
    "process.1.desc": "We understand the problem before talking tech.",
    "process.2.title": "Proposal",
    "process.2.desc": "Scope, deadline and fixed price, in writing.",
    "process.3.title": "Development",
    "process.3.desc": "Partial deliveries so you can follow along closely.",
    "process.4.title": "Launch & support",
    "process.4.desc": "Deployment, training and ongoing maintenance.",
    "about.title": "About us",
    "about.body": "disalvoIT is a lean development shop: small teams, direct contact with the developer and continuous delivery. No layers of middlemen and no budget surprises.",
    "values.agilidade.title": "Agility",
    "values.agilidade.desc": "Short cycles and frequent releases, from prototype to production.",
    "values.preco.title": "Fair price",
    "values.preco.desc": "Transparent quotes, with no costs hidden along the way.",
    "values.confianca.title": "Reliability",
    "values.confianca.desc": "Code that is tested, documented and maintained after delivery.",
    "contact.title": "Send us a message",
    "contact.subtitle": "Tell us what you need. We reply as fast as we can.",
    "contact.whatsapp": "WhatsApp",
    "footer.copy": "© 2026 disalvoIT. All rights reserved.",
  },
};

const rotatorWords = {
  pt: ["agilidade", "preço justo", "confiabilidade"],
  en: ["agility", "a fair price", "reliability"],
};

const services = [
  { key: "web", icon: "🌐" },
  { key: "mobile", icon: "📱" },
  { key: "ecommerce", icon: "🛒" },
  { key: "manutencao", icon: "🛠️" },
  { key: "integracoes", icon: "🔌" },
  { key: "consultoria", icon: "🧭" },
];

const values = [
  { key: "agilidade", icon: "⚡" },
  { key: "preco", icon: "💰" },
  { key: "confianca", icon: "🛡️" },
];

const t = (lang, key) => i18n[lang][key];

function renderCards(id, lang, items, prefix) {
  document.getElementById(id).innerHTML = items.map(({ key, icon }) => `
    <div class="p-6 rounded-2xl border border-gray-100 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-800/30">
      <div class="w-11 h-11 grid place-items-center rounded-xl bg-blue-100 dark:bg-blue-900/40 text-2xl">${icon}</div>
      <h3 class="mt-4 font-semibold">${t(lang, `${prefix}.${key}.title`)}</h3>
      <p class="mt-2 text-sm text-gray-500 dark:text-gray-400">${t(lang, `${prefix}.${key}.desc`)}</p>
    </div>`).join("");
}

function renderProcess(lang) {
  document.getElementById("process-grid").innerHTML = [1, 2, 3, 4].map((n) => `
    <div class="p-6 rounded-2xl border border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-800/30">
      <div class="w-9 h-9 grid place-items-center rounded-full bg-blue-600 text-white font-bold">${n}</div>
      <h3 class="mt-4 font-semibold">${t(lang, `process.${n}.title`)}</h3>
      <p class="mt-2 text-sm text-gray-500 dark:text-gray-400">${t(lang, `process.${n}.desc`)}</p>
    </div>`).join("");
}

let rotatorIndex = 0;
let currentLang = "pt";

function setLang(lang) {
  currentLang = lang;
  localStorage.lang = lang;
  document.documentElement.lang = lang === "pt" ? "pt-BR" : "en";
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const value = i18n[lang][el.getAttribute("data-i18n")];
    if (value !== undefined) el.textContent = value;
  });
  renderCards("service-grid", lang, services, "services");
  renderCards("values-grid", lang, values, "values");
  renderProcess(lang);
  document.getElementById("rotator").textContent = rotatorWords[lang][rotatorIndex];
  document.getElementById("lang-pt").className = "px-2.5 py-1 rounded-full" + (lang === "pt" ? " bg-white dark:bg-gray-900 shadow" : "");
  document.getElementById("lang-en").className = "px-2.5 py-1 rounded-full" + (lang === "en" ? " bg-white dark:bg-gray-900 shadow" : "");
}

document.getElementById("contact-email").href = "mailto:" + CONTACT_EMAIL;
document.getElementById("contact-email").textContent = CONTACT_EMAIL;
document.getElementById("contact-whatsapp").href = "https://wa.me/" + WHATSAPP;

document.getElementById("lang-pt").addEventListener("click", () => setLang("pt"));
document.getElementById("lang-en").addEventListener("click", () => setLang("en"));
document.getElementById("theme-toggle").addEventListener("click", () => {
  document.documentElement.classList.toggle("dark");
  localStorage.theme = document.documentElement.classList.contains("dark") ? "dark" : "light";
});

setInterval(() => {
  rotatorIndex = (rotatorIndex + 1) % rotatorWords[currentLang].length;
  document.getElementById("rotator").textContent = rotatorWords[currentLang][rotatorIndex];
}, 2200);

setLang(localStorage.lang === "en" ? "en" : "pt");
