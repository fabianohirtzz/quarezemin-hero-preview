/* Nossas Bebidas · filtro da grade de rótulos.
 * Os dropdowns (.fluid-dd) são iniciados por bebidas-carousel.js, que
 * dispara o evento "bebidas:filter" a cada escolha. Aqui a grade escuta
 * esse evento e mostra só os cards de linha e tipo selecionados. */
(function () {
  const wrap  = document.getElementById("bebidas-grid-wrap");
  const count = document.getElementById("bebidas-grid-count");
  const empty = document.getElementById("bebidas-grid-empty");
  if (!wrap) return;
  let cards = Array.from(wrap.querySelectorAll(".bebida-card"));

  // Os rótulos vêm do cadastro do painel; o HTML traz uma cópia de reserva.
  const MEDALHA = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15.477 12.89 1.515 8.526a.5.5 0 0 1-.81.47l-3.58-2.687a1 1 0 0 0-1.197 0l-3.586 2.686a.5.5 0 0 1-.81-.469l1.514-8.526"/><circle cx="12" cy="8" r="6"/></svg>';
  const SETA = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 5l7 7-7 7"/></svg>';
  const tag = (nome, classe, texto) => {
    const n = document.createElement(nome);
    if (classe) n.className = classe;
    if (texto != null) n.textContent = texto;
    return n;
  };
  function montar(p) {
    const a = tag("a", "bebida-card");
    a.href = p.href;
    a.dataset.line = p.linha;
    a.dataset.type = p.tipo;
    const garrafa = tag("div", "bebida-card__bottle");
    const pr = (p.premios || [])[0];
    if (pr) {
      const selo = tag("span", "bebida-card__prize");
      selo.innerHTML = MEDALHA;
      selo.append(`${pr.metal.charAt(0).toUpperCase()}${pr.metal.slice(1)}${pr.ano ? ` · ${pr.ano}` : ""}`);
      garrafa.append(selo);
    }
    const img = new Image();
    img.src = p.foto;
    img.alt = p.nome;
    img.loading = "lazy";
    garrafa.append(img);
    const cta = tag("span", "bebida-card__cta", "Conheça");
    cta.insertAdjacentHTML("beforeend", SETA);
    a.append(garrafa, tag("p", "bebida-card__line", p.resumo), tag("h3", "bebida-card__name", p.nome), tag("p", "bebida-card__meta", p.meta), cta);
    return a;
  }
  (window.QZ_PRODUTOS || fetch("api/produtos.php", { headers: { Accept: "application/json" } }).then((r) => (r.ok ? r.json() : null)))
    .then((j) => {
      if (!j || !j.ok || !Array.isArray(j.produtos) || !j.produtos.length) return;
      cards = j.produtos.map(montar);
      wrap.replaceChildren(...cards);
      document.querySelectorAll("[data-bebidas-total]").forEach((n) => {
        n.textContent = `${cards.length} ${cards.length === 1 ? "rótulo" : "rótulos"}`;
      });
      apply();
    })
    .catch(() => {});

  const current = (filter) =>
    document.querySelector(`.fluid-dd[data-filter="${filter}"] .fluid-dd__value`)?.dataset.value || "";

  function apply() {
    const ln = current("line");
    const tp = current("type");
    let shown = 0;
    cards.forEach((card) => {
      const match = (!ln || card.dataset.line === ln) && (!tp || card.dataset.type === tp);
      card.hidden = !match;
      if (match) {
        shown += 1;
        card.classList.remove("is-entering");
        void card.offsetWidth; // reinicia a animação de entrada
        card.classList.add("is-entering");
      }
    });
    if (count) count.textContent = shown === 1 ? "1 rótulo" : `${shown} rótulos`;
    if (empty) empty.hidden = shown !== 0;
  }

  document.addEventListener("bebidas:filter", apply);
})();
