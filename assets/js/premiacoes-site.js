/*
 * Página Premiações: a linha do tempo vem do painel (Marketing > Premiações).
 * Sem resposta da API (prévia estática), fica a linha do tempo escrita no HTML.
 */
(() => {
  const lista = document.querySelector(".premiacoes__timeline");
  if (!lista) return;

  const ICONES = {
    medalha: '<path d="m15.477 12.89 1.515 8.526a.5.5 0 0 1-.81.47l-3.58-2.687a1 1 0 0 0-1.197 0l-3.586 2.686a.5.5 0 0 1-.81-.469l1.514-8.526"/><circle cx="12" cy="8" r="6"/>',
    selo: '<path d="M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10Z"/><path d="m9 12 2 2 4-4"/>',
    territorio: '<path d="M3 21h18M5 21V8l7-5 7 5v13M9 21v-7h6v7"/>',
    mundo: '<circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>',
  };
  const el = (tag, cls, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  };

  function item(p) {
    const li = el("li", "premiacoes__entry");
    li.dataset.reveal = "prem";
    const conteudo = el("div", "premiacoes__entry-content");
    if (p.linha) conteudo.append(el("p", "premiacoes__entry-line", p.linha));
    const h3 = el("h3", "premiacoes__entry-title");
    h3.append(p.titulo.antes, el("em", null, p.titulo.destaque), p.titulo.depois);
    conteudo.append(h3, el("p", "premiacoes__entry-desc", p.descricao));
    const medalha = el("span", "premiacoes__entry-medal");
    medalha.setAttribute("aria-hidden", "true");
    // ícone fixo da lista acima, sem dado do usuário
    medalha.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${ICONES[p.icone] || ICONES.medalha}</svg>`;
    li.append(el("span", "premiacoes__entry-year", p.ano), conteudo, medalha);
    return li;
  }

  function revelar(nodes) {
    if (!("IntersectionObserver" in window)) {
      nodes.forEach((n) => n.classList.add("is-revealed"));
      return;
    }
    const obs = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        e.target.classList.add("is-revealed");
        obs.unobserve(e.target);
      });
    }, { threshold: 0.18 });
    nodes.forEach((n) => obs.observe(n));
  }

  fetch("api/premiacoes.php", { headers: { Accept: "application/json" } })
    .then((r) => (r.ok ? r.json() : null))
    .then((j) => {
      if (!j || !j.ok || !Array.isArray(j.premiacoes) || !j.premiacoes.length) return;
      const itens = j.premiacoes.map(item);
      lista.replaceChildren(...itens);
      revelar(itens);
      // "Linha do tempo · 2012 a 2026" acompanha os anos cadastrados
      const anos = j.premiacoes.map((p) => parseInt(p.ano, 10)).filter((n) => n > 1900);
      const eyebrow = document.querySelector(".premiacoes__eyebrow");
      if (eyebrow && anos.length) {
        const txt = [...eyebrow.childNodes].find((n) => n.nodeType === 3 && n.textContent.trim());
        if (txt) txt.textContent = `Linha do tempo · ${Math.min(...anos)} a ${Math.max(...anos)}`;
      }
    })
    .catch(() => {});
})();
