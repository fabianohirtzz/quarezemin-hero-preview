/*
 * Visitas e Eventos: as experiências vêm do painel (Marketing > Experiências).
 *  · Remonta os cards de "Experiências disponíveis" (foto, título, descrição, itens, etiqueta).
 *  · Preenche o "Tipo de experiência" do formulário de visita com as mesmas opções.
 * Sem resposta da API (prévia estática), ficam os cards e as opções do HTML.
 */
(() => {
  const grid = document.querySelector(".exp-top__grid");
  const select = document.querySelector('.visitas__form[data-form="visitas"] [name="experiencia"]');
  if (!grid && !select) return;

  const ICONES = [
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0"/><circle cx="12" cy="10" r="3"/></svg>',
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M8 22h8"/><path d="M7 10h10"/><path d="M12 15v7"/><path d="M12 15a5 5 0 0 0 5-5c0-2-.5-3.5-2-8H9c-1.5 4.5-2 6-2 8a5 5 0 0 0 5 5Z"/></svg>',
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z"/></svg>',
  ];
  const CHECK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>';
  const SETA = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 5l7 7-7 7"/></svg>';

  const el = (tag, cls, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  };

  function card(x, i) {
    const art = el("article", "exp-feature");
    art.dataset.reveal = "exp";
    art.style.setProperty("--d", `${(i % 3) * 120}ms`);

    const media = el("div", "exp-feature__media");
    const img = el("img");
    img.src = x.foto;
    img.alt = x.titulo;
    img.loading = "lazy";
    media.append(img);
    if (x.etiqueta) media.append(el("span", "exp-feature__tag", x.etiqueta));

    const body = el("div", "exp-feature__body");
    const icone = el("span", "exp-feature__icon");
    icone.setAttribute("aria-hidden", "true");
    icone.innerHTML = ICONES[i % ICONES.length]; // ícone fixo, sem dado do usuário
    const h3 = el("h3", "exp-feature__title");
    const sp = x.titulo.indexOf(" ");
    h3.append(el("em", null, sp > 0 ? x.titulo.slice(0, sp) : x.titulo), sp > 0 ? x.titulo.slice(sp) : "");
    body.append(icone, h3, el("p", "exp-feature__desc", x.descricao));
    if (x.itens && x.itens.length) {
      const ul = el("ul", "exp-feature__list");
      x.itens.forEach((t) => {
        const li = el("li");
        li.innerHTML = CHECK;
        li.append(t);
        ul.append(li);
      });
      body.append(ul);
    }
    const cta = el("button", "exp-feature__cta");
    cta.type = "button";
    cta.dataset.agendar = "visitas";
    cta.dataset.experiencia = x.slug;
    cta.append(el("span", null, "Agendar esta visita"));
    cta.insertAdjacentHTML("beforeend", SETA);
    body.append(cta);

    art.append(media, body);
    return art;
  }

  // Os cards novos entram na tela com a mesma animação dos outros blocos da página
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

  fetch("api/experiencias.php", { headers: { Accept: "application/json" } })
    .then((r) => (r.ok ? r.json() : null))
    .then((j) => {
      if (!j || !j.ok || !Array.isArray(j.experiencias) || !j.experiencias.length) return;
      const lista = j.experiencias;
      if (grid) {
        const cards = lista.map(card);
        grid.replaceChildren(...cards);
        grid.classList.toggle("exp-top__grid--solo", lista.length === 1);
        grid.classList.toggle("exp-top__grid--tres", lista.length % 3 === 0);
        revelar(cards);
      }
      if (select) {
        const atual = select.value;
        select.replaceChildren(new Option("Selecione…", ""), ...lista.map((x) => new Option(x.titulo, x.slug)));
        if (lista.some((x) => x.slug === atual)) select.value = atual;
      }
    })
    .catch(() => {});
})();
