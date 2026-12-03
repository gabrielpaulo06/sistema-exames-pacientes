// Aplica o tema salvo antes de desenhar a página.
try {
  const tema = localStorage.getItem("tema");
  const escuro = tema ? tema === "escuro" : matchMedia("(prefers-color-scheme: dark)").matches;
  if (escuro) document.documentElement.classList.add("dark");
} catch {}
