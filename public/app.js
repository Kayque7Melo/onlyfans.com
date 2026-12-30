const $ = (selector) => document.querySelector(selector);
const cookies = $("#cookies");
const header = $("header");
const bio = $("#bio");
const expand = $("#expand");
const authForm = $("#auth");
const authToggle = $("#auth-toggle");
const checkout = $("#checkout");
const qr = $("#qr");
const pixField = $("#pix");
const copy = $("#copy");
const payStatus = $("#pay-status");
const planNames = { "1": "1 mês", "3": "3 meses", "6": "6 meses", "12": "12 meses" };
let user = null;
let plan = "1";
let poll;
const info = {
  cookies: [
    "Aviso de Cookies",
    "Usamos cookies para manter sua sessão e guardar o tema no navegador. Não há rastreamento.",
  ],
  help: [
    "Ajuda e suporte",
    "Crie sua conta com e-mail e senha, escolha um plano e pague com PIX. O acesso é liberado após a confirmação do pagamento.",
  ],
  privacy: [
    "Privacidade",
    "Seu e-mail e senha ficam neste servidor e a senha é guardada de forma criptografada. Os dados de login não são compartilhados.",
  ],
  terms: [
    "Termos de Serviço",
    "A assinatura é cobrada via PIX pela TichuPay e pode ser cancelada a qualquer momento.",
  ],
  language: ["Idioma", "Português é o idioma disponível nesta prévia."],
};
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
  $("#theme span").textContent = dark ? "Modo claro" : "Modo noturno";
}
function update() {
  header.classList.toggle("solid", $("main").getBoundingClientRect().top < -56);
  expand.hidden = bio.scrollHeight <= 84;
}
function setAuthMode(mode) {
  const signup = mode === "signup";
  $("#auth-title").textContent = signup ? "Criar conta" : "Entrar para assinar";
  $("#auth-submit").textContent = signup ? "CRIAR CONTA" : "ENTRAR";
  $("#auth-username").hidden = !signup;
  $("#auth-username").required = signup;
  $("#auth-password").autocomplete = signup ? "new-password" : "current-password";
  $("#auth-error").textContent = "";
  $("#auth .switch").firstChild.textContent = signup
    ? "Já tem conta? "
    : "Não tem conta? ";
  authToggle.textContent = signup ? "Entrar" : "Criar conta";
  authForm.dataset.mode = mode;
}
function syncAccount() {
  const btn = $("#account");
  if (user) {
    btn.textContent = "@" + user.username + " · Sair";
    delete btn.dataset.dialog;
  } else {
    btn.textContent = "Iniciar sessão";
    btn.dataset.dialog = "subscribe";
  }
}
async function logout() {
  await fetch("/api/logout", { method: "POST" });
  user = null;
  syncAccount();
}
async function charge() {
  clearInterval(poll);
  qr.hidden = true;
  qr.removeAttribute("src");
  pixField.value = "";
  copy.disabled = true;
  $("#checkout-plan").textContent = "Gerando cobrança PIX…";
  payStatus.textContent = "";
  try {
    const response = await fetch("/api/pix", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ plan }),
    });
    const result = await response.json();
    if (!response.ok) {
      payStatus.textContent = result.error || "Não foi possível gerar o PIX.";
      return;
    }
    $("#checkout-plan").textContent =
      "Assinatura de " + planNames[plan] + " — " + result.amount_label;
    qr.src = result.qr;
    qr.hidden = false;
    pixField.value = result.pix;
    copy.disabled = false;
    payStatus.textContent = "Aguardando o pagamento do PIX…";
    poll = setInterval(async () => {
      try {
        const check = await fetch("/api/pix/" + encodeURIComponent(result.id));
        const status = await check.json();
        if (status.status === "paid") {
          clearInterval(poll);
          payStatus.textContent = "Pagamento confirmado! Sua assinatura está ativa.";
          copy.disabled = true;
        }
      } catch {}
    }, 5000);
  } catch {
    payStatus.textContent = "Falha de conexão com o servidor.";
  }
}
async function renderSubscribe() {
  if (!user) {
    clearInterval(poll);
    checkout.hidden = true;
    authForm.hidden = false;
    setAuthMode("login");
    return;
  }
  authForm.hidden = true;
  checkout.hidden = false;
  await charge();
}
if (localStorage.getItem("aviso")) cookies.remove();
setTheme(localStorage.getItem("tema") === "escuro");
update();
addEventListener("scroll", update, { passive: true });
addEventListener("resize", update);
document.fonts.ready.then(update);
fetch("/api/me")
  .then((response) => response.json())
  .then((data) => {
    user = data.user;
    syncAccount();
  })
  .catch(() => {});
authToggle.addEventListener("click", () =>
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
    $("#auth-error").textContent = result.error || "Não foi possível continuar.";
    return;
  }
  user = result.user;
  syncAccount();
  await renderSubscribe();
});
copy.addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(pixField.value);
  } catch {
    pixField.select();
  }
  copy.textContent = "CÓDIGO COPIADO!";
  setTimeout(() => (copy.textContent = "COPIAR CÓDIGO PIX"), 1500);
});
document.addEventListener("click", async (event) => {
  const button = event.target.closest("button");
  if (!button) {
    if (event.target.matches("dialog")) {
      const box = event.target.getBoundingClientRect();
      if (
        event.clientX < box.left ||
        event.clientX > box.right ||
        event.clientY < box.top ||
        event.clientY > box.bottom
      )
        event.target.close();
    }
    return;
  }
  const d = button.dataset;
  if (d.choice) {
    cookies.remove();
    localStorage.setItem("aviso", d.choice);
    update();
  }
  if ("top" in d) scrollTo({ top: 0, behavior: "smooth" });
  if ("close" in d) button.closest("dialog").close();
  if (d.info) notice(...info[d.info]);
  if (button.id === "account" && user) {
    await logout();
    notice("Sessão encerrada", "Você saiu da sua conta.");
    return;
  }
  if (d.dialog) {
    if (d.dialog === "subscribe") {
      plan = d.plan || "1";
      show(d.dialog);
      await renderSubscribe();
      return;
    }
    show(d.dialog);
  }
  if (button.id === "theme") {
    const dark = !document.documentElement.classList.contains("dark");
    setTheme(dark);
    localStorage.setItem("tema", dark ? "escuro" : "claro");
  }
  if (button === expand) {
    const open = bio.classList.toggle("full");
    expand.textContent = open ? "Menos informações" : "Mais informações";
    expand.setAttribute("aria-expanded", open);
  }
  if (d.count !== undefined) {
    for (const tab of document.querySelectorAll(".tabs button"))
      tab.setAttribute("aria-pressed", tab === button);
    $("#count").textContent = d.count;
    $("#unlock").textContent =
      button === button.parentElement.firstElementChild
        ? "INSCREVA-TE PARA VER AS PUBLICAÇÕES DO UTILIZADOR"
        : "INSCREVA-TE PARA VER A MÍDIA DO UTILIZADOR";
  }
  if ("share" in d) {
    try {
      await navigator.clipboard.writeText(location.href);
      notice("Link copiado", location.href);
    } catch {
      notice("Compartilhar perfil", location.href);
    }
  }
});
