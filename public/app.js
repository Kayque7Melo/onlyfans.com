const $ = (selector) => document.querySelector(selector);
const cookies = $("#cookies");
const header = $("header");
const bio = $("#bio");
const expand = $("#expand");
const info = {
  cookies: [
    "Aviso de Cookies",
    "Esta prévia salva apenas a escolha do aviso e o tema no armazenamento local do navegador. Não há rastreamento.",
  ],
  help: [
    "Ajuda e suporte",
    "Use Mais informações para ver a descrição completa. Selecione um plano para conferir os benefícios. Esta prévia funciona sem login e sem cobrança.",
  ],
  privacy: [
    "Privacidade",
    "Os arquivos do perfil são carregados localmente. Esta página não recebe dados de login nem de pagamento.",
  ],
  terms: [
    "Termos de Serviço",
    "Demonstração local. Nenhuma assinatura é contratada nesta tela.",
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
if (localStorage.getItem("aviso")) cookies.remove();
setTheme(localStorage.getItem("tema") === "escuro");
update();
addEventListener("scroll", update, { passive: true });
addEventListener("resize", update);
document.fonts.ready.then(update);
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
  if (d.dialog) {
    $("#selected").textContent =
      button.classList.contains("blue") && button.id !== "unlock"
        ? Array.from(button.children, (x) => x.textContent).join(" · ")
        : "";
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
