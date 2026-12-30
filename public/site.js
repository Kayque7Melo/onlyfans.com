const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => document.querySelectorAll(selector);

const I18N = {
  pt: {
    "pay.more": "Outras formas de pagamento",
    "close": "FECHAR",
    "nav.home": "Página inicial",
    "nav.more": "Mais",
    "profile.more": "Mais informações",
    "profile.less": "Menos informações",
    "plan.title": "ASSINATURA",
    "plan.subscribe": "ASSINAR",
    "plan.packages": "PACOTES DE ASSINATURA",
    "plan.1": "1 mês",
    "plan.3": "3 meses",
    "plan.6": "6 meses",
    "plan.12": "12 meses",
    "plan.months": "{n} MESES ({d}% de desconto)",
    "plan.total": "total de {v}",
    "plan.perMonth": "por mês",
    "plan.gift": "Último REGALO para seguir HABLANDO",
    "tab.posts": "POSTAGEM",
    "tab.media": "MÍDIA",
    "locked.posts": "INSCREVA-TE PARA VER AS PUBLICAÇÕES DO UTILIZADOR",
    "locked.media": "INSCREVA-TE PARA VER A MÍDIA DO UTILIZADOR",
    "footer.privacy": "Privacidade",
    "footer.cookies": "Aviso de Cookies",
    "footer.terms": "Termos de Serviço",
    "menu.help": "Ajuda e suporte",
    "menu.dark": "Modo noturno",
    "menu.light": "Modo claro",
    "menu.login": "Iniciar sessão",
    "menu.logout": "Sair",
    "sub.title": "SUBSCREVA E OBTENHA ESTES BENEFÍCIOS:",
    "sub.b1": "Acesso total ao conteúdo deste usuário",
    "sub.b2": "Mensagem direta com este usuário",
    "sub.b3": "Pagamento único, sem renovação automática",
    "auth.login": "Entrar na conta Kiki Glam",
    "auth.signup": "Criar conta",
    "auth.username": "Nome de usuário",
    "auth.email": "E-mail",
    "auth.password": "Senha",
    "auth.submitLogin": "ENTRAR",
    "auth.submitSignup": "CRIAR CONTA",
    "auth.noAccount": "Não tem conta? ",
    "auth.hasAccount": "Já tem conta? ",
    "auth.toggleLogin": "Entrar",
    "auth.toggleSignup": "Criar conta",
    "pay.pix": "PIX",
    "pay.pixHint": "Aprovação imediata",
    "pay.card": "Cartão de Crédito",
    "pay.cardHint": "Pague em segundos",
    "pay.name": "Nome completo",
    "pay.phone": "Telefone (WhatsApp)",
    "pay.doc": "CPF",
    "pay.cardNumber": "Número do cartão",
    "pay.expiry": "MM/AA",
    "pay.cvv": "CVV",
    "pay.submit": "PAGAR {v}",
    "pay.processing": "Processando o pagamento…",
    "pay.waiting": "Aguardando o pagamento do PIX. O acesso é liberado após a confirmação.",
    "pay.confirmed": "Pagamento confirmado! Sua assinatura está ativa.",
    "pay.declined": "Pagamento não autorizado. Verifique os dados do cartão e tente novamente.",
    "pay.failed": "Não foi possível concluir o pagamento.",
    "pay.sdkMissing": "Não foi possível carregar o pagamento por cartão.",
    "pay.copy": "COPIAR CÓDIGO PIX",
    "pay.copied": "CÓDIGO COPIADO!",
    "pay.pixCode": "PIX copia e cola",
    "cookies.text": "Usamos cookies para o funcionamento deste site. Consulte nosso",
    "cookies.link": "Aviso de Cookies",
    "cookies.necessary": "SOMENTE COOKIES NECESSÁRIOS",
    "cookies.all": "ACEITAR TUDO",
    "info.cookies": "Aviso de Cookies",
    "info.cookiesText": "Usamos cookies para manter sua sessão e guardar o tema no navegador. Não há rastreamento.",
    "info.help": "Ajuda e suporte",
    "info.helpText": "Crie sua conta com e-mail e senha, escolha um plano e escolha a forma de pagamento. O acesso é liberado após a confirmação do pagamento.",
    "info.privacy": "Privacidade",
    "info.privacyText": "Seu e-mail e senha ficam neste servidor e a senha é guardada de forma criptografada. Os dados de login não são compartilhados.",
    "info.terms": "Termos de Serviço",
    "info.termsText": "O acesso vale pelo período selecionado e não se renova automaticamente. Os pagamentos são processados com segurança pela Cakto.",
    "info.language": "Idioma",
    "info.languageText": "O idioma e o valor são ajustados automaticamente conforme o país de acesso.",
    "notice.logout": "Sessão encerrada",
    "notice.logoutText": "Você saiu da sua conta.",
    "notice.copied": "Link copiado",
    "notice.share": "Compartilhar perfil",
    "lang": "Português",
  },
  es: {
    "pay.more": "Otros métodos de pago",
    "close": "CERRAR",
    "nav.home": "Inicio",
    "nav.more": "Más",
    "profile.more": "Más información",
    "profile.less": "Menos información",
    "plan.title": "SUSCRIPCIÓN",
    "plan.subscribe": "SUSCRIBIRSE",
    "plan.packages": "PAQUETES DE SUSCRIPCIÓN",
    "plan.1": "1 mes",
    "plan.3": "3 meses",
    "plan.6": "6 meses",
    "plan.12": "12 meses",
    "plan.months": "{n} MESES ({d}% de descuento)",
    "plan.total": "total de {v}",
    "plan.perMonth": "por mes",
    "plan.gift": "Último REGALO para seguir HABLANDO",
    "tab.posts": "PUBLICACIÓN",
    "tab.media": "MEDIO",
    "locked.posts": "SUSCRÍBETE PARA VER LAS PUBLICACIONES DEL USUARIO",
    "locked.media": "SUSCRÍBETE PARA VER EL CONTENIDO DEL USUARIO",
    "footer.privacy": "Privacidad",
    "footer.cookies": "Aviso de Cookies",
    "footer.terms": "Términos del Servicio",
    "menu.help": "Ayuda y soporte",
    "menu.dark": "Modo oscuro",
    "menu.light": "Modo claro",
    "menu.login": "Iniciar sesión",
    "menu.logout": "Salir",
    "sub.title": "SUSCRÍBETE Y OBTÉN ESTOS BENEFICIOS:",
    "sub.b1": "Acceso total al contenido de este usuario",
    "sub.b2": "Mensaje directo con este usuario",
    "sub.b3": "Pago único, sin renovación automática",
    "auth.login": "Entra en tu cuenta de Kiki Glam",
    "auth.signup": "Crear cuenta",
    "auth.username": "Nombre de usuario",
    "auth.email": "Correo electrónico",
    "auth.password": "Contraseña",
    "auth.submitLogin": "ENTRAR",
    "auth.submitSignup": "CREAR CUENTA",
    "auth.noAccount": "¿No tienes cuenta? ",
    "auth.hasAccount": "¿Ya tienes cuenta? ",
    "auth.toggleLogin": "Entrar",
    "auth.toggleSignup": "Crear cuenta",
    "pay.pix": "PIX",
    "pay.pixHint": "Aprobación inmediata",
    "pay.card": "Tarjeta de Crédito",
    "pay.cardHint": "Paga en segundos",
    "pay.name": "Nombre completo",
    "pay.phone": "Teléfono (WhatsApp)",
    "pay.doc": "Documento",
    "pay.cardNumber": "Número de tarjeta",
    "pay.expiry": "MM/AA",
    "pay.cvv": "CVV",
    "pay.submit": "PAGAR {v}",
    "pay.processing": "Procesando el pago…",
    "pay.waiting": "Esperando el pago PIX. El acceso se libera tras la confirmación.",
    "pay.confirmed": "¡Pago confirmado! Tu suscripción está activa.",
    "pay.declined": "Pago no autorizado. Revisa los datos de la tarjeta e inténtalo de nuevo.",
    "pay.failed": "No fue posible completar el pago.",
    "pay.sdkMissing": "No fue posible cargar el pago con tarjeta.",
    "pay.copy": "COPIAR CÓDIGO PIX",
    "pay.copied": "¡CÓDIGO COPIADO!",
    "pay.pixCode": "PIX copia y pega",
    "cookies.text": "Usamos cookies para el funcionamiento de este sitio. Consulta nuestro",
    "cookies.link": "Aviso de Cookies",
    "cookies.necessary": "SOLO COOKIES NECESARIAS",
    "cookies.all": "ACEPTAR TODO",
    "info.cookies": "Aviso de Cookies",
    "info.cookiesText": "Usamos cookies para mantener tu sesión y guardar el tema en el navegador. No hay rastreo.",
    "info.help": "Ayuda y soporte",
    "info.helpText": "Crea tu cuenta con correo y contraseña, elige un plan y elige el método de pago. El acceso se libera tras confirmar el pago.",
    "info.privacy": "Privacidad",
    "info.privacyText": "Tu correo y contraseña se guardan en este servidor y la contraseña se almacena cifrada. Los datos de acceso no se comparten.",
    "info.terms": "Términos del Servicio",
    "info.termsText": "El acceso no se renueva automáticamente. Los pagos son procesados de forma segura por Cakto.",
    "info.language": "Idioma",
    "info.languageText": "El idioma y el valor se ajustan automáticamente según el país de acceso.",
    "notice.logout": "Sesión cerrada",
    "notice.logoutText": "Has salido de tu cuenta.",
    "notice.copied": "Enlace copiado",
    "notice.share": "Compartir perfil",
    "lang": "Español",
  },
  en: {
    "pay.more": "Other payment methods",
    "close": "CLOSE",
    "nav.home": "Home",
    "nav.more": "More",
    "profile.more": "More information",
    "profile.less": "Less information",
    "plan.title": "SUBSCRIPTION",
    "plan.subscribe": "SUBSCRIBE",
    "plan.packages": "SUBSCRIPTION PACKAGES",
    "plan.1": "1 month",
    "plan.3": "3 months",
    "plan.6": "6 months",
    "plan.12": "12 months",
    "plan.months": "{n} MONTHS ({d}% off)",
    "plan.total": "total of {v}",
    "plan.perMonth": "per month",
    "plan.gift": "Last GIFT to keep TALKING",
    "tab.posts": "POST",
    "tab.media": "MEDIA",
    "locked.posts": "SUBSCRIBE TO SEE THIS USER'S POSTS",
    "locked.media": "SUBSCRIBE TO SEE THIS USER'S MEDIA",
    "footer.privacy": "Privacy",
    "footer.cookies": "Cookie Notice",
    "footer.terms": "Terms of Service",
    "menu.help": "Help and support",
    "menu.dark": "Dark mode",
    "menu.light": "Light mode",
    "menu.login": "Sign in",
    "menu.logout": "Sign out",
    "sub.title": "SUBSCRIBE AND GET THESE BENEFITS:",
    "sub.b1": "Full access to this user's content",
    "sub.b2": "Direct message with this user",
    "sub.b3": "One payment, no automatic renewal",
    "auth.login": "Sign in to Kiki Glam",
    "auth.signup": "Create account",
    "auth.username": "Username",
    "auth.email": "Email",
    "auth.password": "Password",
    "auth.submitLogin": "SIGN IN",
    "auth.submitSignup": "CREATE ACCOUNT",
    "auth.noAccount": "Don't have an account? ",
    "auth.hasAccount": "Already have an account? ",
    "auth.toggleLogin": "Sign in",
    "auth.toggleSignup": "Create account",
    "pay.pix": "PIX",
    "pay.pixHint": "Instant approval",
    "pay.card": "Credit Card",
    "pay.cardHint": "Pay in seconds",
    "pay.name": "Full name",
    "pay.phone": "Phone (WhatsApp)",
    "pay.doc": "Document",
    "pay.cardNumber": "Card number",
    "pay.expiry": "MM/YY",
    "pay.cvv": "CVV",
    "pay.submit": "PAY {v}",
    "pay.processing": "Processing payment…",
    "pay.waiting": "Waiting for the PIX payment. Access is granted after confirmation.",
    "pay.confirmed": "Payment confirmed! Your subscription is active.",
    "pay.declined": "Payment not authorized. Check your card details and try again.",
    "pay.failed": "We couldn't complete the payment.",
    "pay.sdkMissing": "We couldn't load card payment.",
    "pay.copy": "COPY PIX CODE",
    "pay.copied": "CODE COPIED!",
    "pay.pixCode": "PIX copy and paste",
    "cookies.text": "We use cookies to run this site. See our",
    "cookies.link": "Cookie Notice",
    "cookies.necessary": "NECESSARY COOKIES ONLY",
    "cookies.all": "ACCEPT ALL",
    "info.cookies": "Cookie Notice",
    "info.cookiesText": "We use cookies to keep your session and store the theme in your browser. There is no tracking.",
    "info.help": "Help and support",
    "info.helpText": "Create your account with email and password, pick a plan and select a payment method. Access is granted after the payment is confirmed.",
    "info.privacy": "Privacy",
    "info.privacyText": "Your email and password are stored on this server and the password is kept encrypted. Login data is not shared.",
    "info.terms": "Terms of Service",
    "info.termsText": "Access does not renew automatically. Payments are securely processed by Cakto.",
    "info.language": "Language",
    "info.languageText": "The language and price are adjusted automatically based on your country.",
    "notice.logout": "Signed out",
    "notice.logoutText": "You have signed out of your account.",
    "notice.copied": "Link copied",
    "notice.share": "Share profile",
    "lang": "English",
  },
};

const authForm = $("#auth");
const payForm = $("#pay");
const checkout = $("#checkout");
const qr = $("#qr");
const pixField = $("#pix");
const copy = $("#copy");
const payStatus = $("#pay-status");
const pixStatus = $("#pix-status");

let geo = { country: "BR", language: "pt", currency: "BRL", clientId: "", plans: {} };
let user = null;
let plan = "1";
let method = "pix";
let sdk = null;
let antifraudStarted = false;

const t = (key, vars) => {
  const dict = I18N[geo.language] || I18N.pt;
  let text = dict[key] ?? I18N.pt[key] ?? "";
  if (vars)
    for (const [k, v] of Object.entries(vars))
      text = text.replaceAll("{" + k + "}", v);
  return text;
};

const planLabel = () => t("plan." + plan);

const deviceId = () => {
  let id = localStorage.getItem("device");
  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem("device", id);
  }
  return id;
};

function applyI18n() {
  document.documentElement.lang =
    geo.language === "en" ? "en" : geo.language + "-" + geo.country;
  for (const element of $$("[data-i18n]"))
    element.textContent = t(element.dataset.i18n);
  for (const element of $$("[data-i18n-ph]"))
    element.placeholder = t(element.dataset.i18nPh);
  for (const field of $$("#pay input"))
    field.setAttribute("aria-label", field.placeholder);
  $("#lang-label").textContent = t("lang");
  $("#theme-label").textContent = document.documentElement.classList.contains("dark")
    ? t("menu.light")
    : t("menu.dark");
}

function renderPlans() {
  for (const button of $$("[data-dialog='subscribe'][data-plan]")) {
    const info = geo.plans[button.dataset.plan];
    if (!info) { button.hidden = true; continue; }
    const name = button.querySelector(".plan-name");
    const total = button.querySelector(".plan-total");
    const monthly = button.querySelector(".plan-monthly");
    if (monthly) monthly.textContent = info.label + " " + t("plan.perMonth");
    if (name) name.textContent = t("plan.months", { n: info.months, d: info.discount });
    if (total) total.textContent = t("plan.total", { v: info.label });
  }
}

function show(id) {
  $("dialog[open]")?.close();
  const dialog = $("#" + id);
  dialog.showModal();
  dialog.scrollTop = 0;
}

function notice(title, text) {
  $("#subject").textContent = title;
  $("#message").textContent = text;
  show("info");
}

function setTheme(dark) {
  document.documentElement.classList.toggle("dark", dark);
  $("#theme-label").textContent = dark ? t("menu.light") : t("menu.dark");
}

function update() {
  $("header").classList.toggle("solid", $("main").getBoundingClientRect().top < -56);
  $("#expand").hidden = $("#bio").scrollHeight <= 84;
}

function setAuthMode(mode) {
  const signup = mode === "signup";
  $("#auth-title").textContent = signup ? t("auth.signup") : t("auth.login");
  $("#auth-submit").textContent = signup ? t("auth.submitSignup") : t("auth.submitLogin");
  $("#auth-username").hidden = !signup;
  $("#auth-username").required = signup;
  $("#auth-password").autocomplete = signup ? "new-password" : "current-password";
  $("#auth-error").textContent = "";
  $("#auth-switch-text").textContent = signup ? t("auth.hasAccount") : t("auth.noAccount");
  $("#auth-toggle").textContent = signup ? t("auth.toggleLogin") : t("auth.toggleSignup");
  authForm.dataset.mode = mode;
}

$("#subscribe").addEventListener("close", () => {
  payForm.reset();
  $("#pay-email").textContent = "";
  checkout.hidden = true;
});

function syncAccount() {
  const active = Boolean(user?.subscription);
  document.body.classList.toggle("member", active);
  const membership = $("#membership");
  membership.hidden = !active;
  membership.textContent = "";
  if (active) {
    const until = { pt: "Acesso ativo até", es: "Acceso activo hasta", en: "Access active until" };
    const expiry = new Date(user.subscription.expiresAt);
    membership.textContent = (until[geo.language] || until.en) + " " + expiry.toLocaleDateString(document.documentElement.lang);
    if ($("#subscribe").open) {
      $("#subscribe").close();
      membership.scrollIntoView({ block: "center" });
    }
    const link = document.createElement("a");
    link.href = "/api/me?access=telegram";
    link.rel = "noreferrer";
    link.target = "_blank";
    link.textContent = { pt: "Entrar no Telegram", es: "Entrar en Telegram", en: "Join on Telegram" }[geo.language];
    membership.append(link);
    sessionStorage.removeItem("payment-started");
  }
  if (!active && returning && Date.now() - Number(sessionStorage.getItem("payment-started")) < 180000) {
    membership.hidden = false;
    const waiting = { pt: "Aguardando confirmação do pagamento.", es: "Esperando la confirmación del pago.", en: "Waiting for payment confirmation." };
    const signIn = { pt: "Entre com sua conta Kiki Glam para acessar o Telegram.", es: "Entra en tu cuenta de Kiki Glam para acceder a Telegram.", en: "Sign in to Kiki Glam to access Telegram." };
    membership.textContent = (user ? waiting : signIn)[geo.language];
    if (!user) {
      const login = document.createElement("button");
      login.textContent = t("menu.login");
      login.dataset.dialog = "subscribe";
      membership.append(login);
    }
  }
  const button = $("#account");
  if (user) {
    button.querySelector("span").textContent = "@" + user.username + " · " + t("menu.logout");
    delete button.dataset.dialog;
  } else {
    button.querySelector("span").textContent = t("menu.login");
    button.dataset.dialog = "subscribe";
  }
}

async function logout() {
  await fetch("/api/logout", { method: "POST" });
  user = null;
  syncAccount();
}

function startAntifraud() {
  if (!sdk || antifraudStarted) return;
  antifraudStarted = true;
  sdk.initAntifraud().catch(() => {});
}

function configureMethods() {
  const brl = geo.currency === "BRL";
  const pixButton = $('#methods [data-method="pix"]');
  if (pixButton) pixButton.hidden = !brl;
  if (!brl) method = "card";
  for (const button of $$("#methods [data-method]")) {
    const selected = button.dataset.method === method;
    button.classList.toggle("active", selected);
    button.setAttribute("aria-pressed", String(selected));
  }
  const info = geo.plans[plan];
  const available = info?.methods || [];
  for (const button of walletButtons) {
    button.hidden = !available.includes(button.dataset.wallet);
    const provider = button.textContent.replace("↗", "").trim();
    button.setAttribute("aria-label", provider + " — Cakto");
  }
  $("#wallets").hidden = !available.length;
  const international = available.includes("credit_card");
  $("#methods").hidden = payForm.hidden = international;
  const note = $("#market-note");
  note.hidden = !international;
  const place = { PT: "Portugal", ES: "España", MX: "México" }[geo.country];
  note.textContent = !international ? "" : geo.country === "PT"
    ? place + " · Preço base " + info.baseLabel + ". Total em euros com taxas e impostos no checkout. PayPal em USD."
    : place + " · Precio base " + info.baseLabel + ". Total en " + geo.localCurrency + " con cargos e impuestos en el checkout. PayPal en USD.";
  const card = method === "card";
  $("#card-fields").hidden = !card;
  for (const field of $$("#card-fields input")) field.disabled = !card;
  const doc = payForm.elements.doc;
  doc.hidden = !brl;
  doc.disabled = !brl;
  doc.required = brl && method === "pix";
  $("#pay-submit span").textContent = t("pay.submit", {
    v: (geo.plans[plan] || {}).label || "",
  });
}

function showCheckout() {
  method = geo.currency === "BRL" ? "pix" : "card";
  authForm.hidden = true;
  payForm.reset();
  $("#pay-email").textContent = user.email;
  payForm.elements.namedItem("name").value = user.fullName || user.username || "";
  payForm.elements.phone.value = user.phone || "";
  $("#subscribe").scrollTop = 0;
  checkout.hidden = false;
  payForm.hidden = false;
  $("#methods").hidden = false;
  $("#pix-result").hidden = true;
  payStatus.textContent = "";
  $("#checkout-plan").textContent = planLabel() + " — " + ((geo.plans[plan] || {}).label || "");
  configureMethods();
  startAntifraud();
}

function showPix(result) {
  $("#wallets").hidden = true;
  payStatus.textContent = "";
  payForm.hidden = true;
  $("#methods").hidden = true;
  $("#pix-result").hidden = false;
  const code = (result.pix && result.pix.code) || "";
  const svg = (result.pix && result.pix.svg) || "";
  if (svg) {
    qr.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
    qr.hidden = false;
  } else {
    qr.removeAttribute("src");
    qr.hidden = true;
  }
  pixField.value = code;
  copy.disabled = !code;
  copy.textContent = t("pay.copy");
  pixStatus.textContent = t("pay.waiting");
}

async function renderSubscribe() {
  if (user?.subscription) return syncAccount();
  if (returning && user && !$("#membership").hidden) {
    $("#subscribe").close();
    return syncAccount();
  }
  if (!user) {
    checkout.hidden = true;
    authForm.hidden = false;
    setAuthMode("login");
    return;
  }
  showCheckout();
}

function splitExpiry(value) {
  const digits = String(value || "").replace(/\D/g, "");
  return [digits.slice(0, 2), digits.slice(2)].map((part) => part.padStart(2, "0"));
}

function paymentError(message) {
  payStatus.dataset.state = "error";
  payStatus.textContent = message || t("pay.failed");
  payStatus.scrollIntoView({ block: "nearest" });
}

const walletButtons = $$("#wallets button");
for (const button of walletButtons) button.addEventListener("click", submitPay);

async function submitPay(event) {
  event.preventDefault();
  const wallet = event.currentTarget.dataset.wallet;
  const data = wallet ? {} : Object.fromEntries(new FormData(payForm));
  const button = $("#pay-submit");
  const controls = [button, ...walletButtons, ...$$("#methods button")];
  for (const control of controls) control.disabled = true;
  payStatus.dataset.state = "pending";
  payStatus.textContent = t("pay.processing");
  try {
    let body = wallet ? { plan, method: "wallet", wallet } : {
      plan,
      method,
      name: data.name,
      phone: data.phone,
      doc: data.doc,
      fingerprint: deviceId(),
    };
    if (!wallet && method === "card") {
      if (!sdk) throw new Error(t("pay.sdkMissing"));
      try {
        await sdk.completeAntifraudProfile();
      } catch {}
      const [expMonth, expYear] = splitExpiry(data.cardExpiry);
      const { cardToken } = await sdk.createToken({
        holderName: data.name,
        cardNumber: String(data.cardNumber || "").replace(/\D/g, ""),
        cvv: String(data.cardCvv || "").replace(/\D/g, ""),
        expMonth,
        expYear,
      });
      let antifraud = "";
      try {
        antifraud = sdk.getAntifraudReference() || "";
      } catch {}
      body = { ...body, cardToken, antifraud };
    }
    const response = await fetch("/api/pay", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const result = await response.json().catch(() => ({}));
    if (!response.ok) {
      paymentError(result.error);
      return;
    }
    if (wallet) {
      const url = new URL(result.url);
      if (url.origin !== "https://pay.cakto.com.br") throw Error(t("pay.failed"));
      sessionStorage.setItem("payment-started", String(Date.now()));
      location.assign(url.href);
      return;
    }
    if (method === "pix") {
      showPix(result);
      sessionStorage.setItem("payment-started", String(Date.now()));
      scheduleRefresh();
      return;
    }
    if (result.status === "paid") {
      payStatus.textContent = t("pay.confirmed");
      await refreshAccount();
    } else {
      paymentError(t("pay.declined"));
    }
  } catch (error) {
    paymentError(error.message);
  } finally {
    for (const control of controls) control.disabled = false;
  }
}

if (localStorage.getItem("aviso")) $("#cookies").remove();
setTheme(localStorage.getItem("tema") === "escuro");
update();
addEventListener("scroll", update, { passive: true });
addEventListener("resize", update);
document.fonts.ready.then(update);

const locationReady = fetch("/api/geo")
  .then((response) => response.json())
  .then((data) => {
    geo = data;
    if (window.Cakto && geo.clientId) {
      try {
        sdk = new window.Cakto.CaktoSDK({ client_id: geo.clientId });
      } catch {
        sdk = null;
      }
    }
    applyI18n();
    renderPlans();
    syncAccount();
    if (!checkout.hidden) showCheckout();
  })
  .catch(() => {});

let refreshTimer;
function scheduleRefresh() {
  clearTimeout(refreshTimer);
  const started = Number(sessionStorage.getItem("payment-started"));
  if (started && Date.now() - started < 180000 && !user?.subscription && !document.hidden)
    refreshTimer = setTimeout(refreshAccount, 5000);
}

async function refreshAccount() {
  const current = user;
  try {
    const response = await fetch("/api/me", { cache: "no-store" });
    if (!response.ok) return;
    const result = await response.json();
    if (current !== user) return;
    user = result.user;
    syncAccount();
  } catch {
    // Preserve the current session when connectivity drops.
  } finally {
    scheduleRefresh();
  }
}

const returning = new URLSearchParams(location.search).get("pagamento") === "retorno";
if (returning) {
  sessionStorage.setItem("payment-started", String(Date.now()));
  history.replaceState(null, "", "/#membership");
}
const accountReady = refreshAccount();
addEventListener("pageshow", event => {
  if (event.persisted) {
    payStatus.textContent = "";
    refreshAccount();
  }
});
document.addEventListener("visibilitychange", () => {
  if (!document.hidden && sessionStorage.getItem("payment-started")) refreshAccount();
});

$("#auth-toggle").addEventListener("click", () =>
  setAuthMode(authForm.dataset.mode === "signup" ? "login" : "signup"),
);

authForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const mode = authForm.dataset.mode || "login";
  const response = await fetch("/api/" + mode, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      email: $("#auth-email").value,
      password: $("#auth-password").value,
      username: $("#auth-username").value,
    }),
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok) {
    $("#auth-error").textContent = result.error || t("pay.failed");
    return;
  }
  user = result.user;
  syncAccount();
  await renderSubscribe();
});

payForm.addEventListener("submit", submitPay);

copy.addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(pixField.value);
  } catch {
    pixField.select();
  }
  copy.textContent = t("pay.copied");
  setTimeout(() => (copy.textContent = t("pay.copy")), 1500);
});

document.addEventListener("click", async (event) => {
  const button = event.target.closest("button");
  if (!button) {
    const dialog = event.target;
    if (dialog.matches && dialog.matches("dialog")) {
      const box = dialog.getBoundingClientRect();
      if (
        event.clientX < box.left ||
        event.clientX > box.right ||
        event.clientY < box.top ||
        event.clientY > box.bottom
      )
        dialog.close();
    }
    return;
  }
  const data = button.dataset;
  if (data.choice) {
    $("#cookies").remove();
    localStorage.setItem("aviso", data.choice);
    update();
  }
  if ("top" in data) scrollTo({ top: 0, behavior: "smooth" });
  if ("close" in data) button.closest("dialog").close();
  if (data.info) notice(t("info." + data.info), t("info." + data.info + "Text"));
  if (data.method) {
    method = data.method;
    $("#pix-result").hidden = true;
    payForm.hidden = false;
    $("#methods").hidden = false;
    payStatus.textContent = "";
    configureMethods();
    startAntifraud();
  }
  if (button.id === "account" && user) {
    await logout();
    notice(t("notice.logout"), t("notice.logoutText"));
    return;
  }
  if (data.dialog) {
    if (data.dialog === "subscribe") {
      await Promise.all([locationReady, accountReady]);
      plan = data.plan || "1";
      show(data.dialog);
      await renderSubscribe();
      return;
    }
    show(data.dialog);
  }
  if (button.id === "theme") {
    const dark = !document.documentElement.classList.contains("dark");
    setTheme(dark);
    localStorage.setItem("tema", dark ? "escuro" : "claro");
  }
  if (button.id === "expand") {
    const open = $("#bio").classList.toggle("full");
    button.textContent = t(open ? "profile.less" : "profile.more");
    button.setAttribute("aria-expanded", open);
  }
  if (data.count !== undefined) {
    for (const tab of $$(".tabs button"))
      tab.setAttribute("aria-pressed", tab === button);
    $("#count").textContent = data.count;
    $("#unlock").textContent = t(
      button === button.parentElement.firstElementChild ? "locked.posts" : "locked.media",
    );
  }
  if ("share" in data) {
    try {
      await navigator.clipboard.writeText(location.href);
      notice(t("notice.copied"), location.href);
    } catch {
      notice(t("notice.share"), location.href);
    }
  }
});
