/*
 * Visitas e Eventos: troca os cards fixos de "Vem aí" pelos eventos publicados no painel.
 * Cada card ganha o botão "Reservar", que abre o formulário de eventos já com o evento e a data.
 * O "Tipo de evento" do formulário vem do painel: eventos da agenda + eventos privados + "Outro".
 * Sem eventos futuros, a seção some. Em host sem PHP (prévia estática) os cards fixos ficam.
 */
(() => {
  const section = document.querySelector(".eventos-feature");
  const wrap = section && section.querySelector(".eventos-feature__wrap");
  if (!wrap) return;

  const ICON = {
    hora: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></svg>',
    local: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0"/><circle cx="12" cy="10" r="3"/></svg>',
    info: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
  };

  const el = (tag, cls, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  };

  function card(ev) {
    const art = el("article", "evento-card");
    const imgBox = el("div", "evento-card__image");
    imgBox.append(el("span", "evento-card__date", ev.data_card));
    const img = el("img");
    img.src = ev.foto;
    img.alt = ev.titulo;
    img.loading = "lazy";
    imgBox.append(img);

    const content = el("div", "evento-card__content");
    if (ev.linha) content.append(el("p", "evento-card__line", ev.linha));
    const h3 = el("h3", "evento-card__title");
    const i = ev.titulo.indexOf(" ");
    h3.append(el("em", null, i > 0 ? ev.titulo.slice(0, i) : ev.titulo), i > 0 ? ev.titulo.slice(i) : "");
    content.append(h3, el("p", "evento-card__desc", ev.descricao));

    const meta = el("div", "evento-card__meta");
    [["hora", ev.horario], ["local", ev.local], ["info", ev.info]].forEach(([icon, txt]) => {
      if (!txt) return;
      const s = el("span");
      s.innerHTML = ICON[icon]; // ícone fixo, sem dado do usuário
      s.append(" " + txt);
      meta.append(s);
    });
    if (meta.childElementCount) content.append(meta);
    const reservar = el("button", "exp-feature__cta evento-card__cta");
    reservar.type = "button";
    reservar.dataset.agendar = "eventos";
    reservar.dataset.tipo = ev.reserva;
    reservar.append(el("span", null, "Reservar"));
    reservar.insertAdjacentHTML("beforeend", '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 5l7 7-7 7"/></svg>');
    content.append(reservar);
    art.append(imgBox, content);
    return art;
  }

  /* ---------- Formulário de eventos: tipos e modo reserva ---------- */
  const form = document.querySelector('.visitas__form[data-form="eventos"]');
  const selTipo = form && form.querySelector('[name="tipo"]');
  const rotulos = form ? {
    pessoas: form.querySelector("[data-rotulo-convidados]"),
    descricao: form.querySelector("[data-rotulo-descricao]"),
    dataHint: form.querySelector('[data-hint="evento-data"]'),
    enviar: form.querySelector('button[type="submit"] span'),
  } : {};
  const fmt = (d) => d.split("-").reverse().join("/");

  // Evento da agenda escolhido: a data é a do evento e a descrição vira opcional
  function modoReserva() {
    if (!selTipo) return;
    const opt = selTipo.selectedOptions[0];
    const data = opt && opt.dataset.data;
    const campoData = form.querySelector('[name="data"]');
    const desc = form.querySelector('[name="descricao"]');
    if (data) {
      campoData.value = data;
      campoData.readOnly = true;
      campoData.min = data;
    } else if (campoData.readOnly) {
      campoData.readOnly = false;
      campoData.value = "";
    }
    desc.required = !data;
    if (rotulos.pessoas) rotulos.pessoas.textContent = data ? "Nº de pessoas" : "Nº de convidados";
    if (rotulos.descricao) rotulos.descricao.textContent = data ? "Observações (opcional)" : "Descrição";
    if (rotulos.dataHint) rotulos.dataHint.textContent = data ? `Data do evento: ${fmt(data)}` : "";
    if (rotulos.enviar) rotulos.enviar.textContent = data ? "Reservar" : "Solicitar proposta";
    desc.placeholder = data ? "Restrições alimentares, acessibilidade, nomes do grupo…" : "Tema, necessidades, serviços desejados…";
  }
  if (selTipo) {
    selTipo.addEventListener("change", modoReserva);
    form.addEventListener("reset", () => setTimeout(modoReserva, 0));
  }

  function preencherTipos(tipos) {
    if (!selTipo || !Array.isArray(tipos) || !tipos.length) return;
    const atual = selTipo.value;
    const opts = tipos.map((t) => {
      const o = new Option(t.rotulo, t.valor);
      if (t.data) o.dataset.data = t.data;
      return o;
    });
    const agenda = opts.filter((o) => o.dataset.data);
    const outros = opts.filter((o) => !o.dataset.data);
    const filhos = [new Option("Selecione…", "")];
    if (agenda.length) {
      const g = document.createElement("optgroup");
      g.label = "Próximos encontros (reserva)";
      g.append(...agenda);
      filhos.push(g);
    }
    const g2 = document.createElement("optgroup");
    g2.label = "Evento privado (proposta)";
    g2.append(...outros);
    filhos.push(g2);
    selTipo.replaceChildren(...filhos);
    if (tipos.some((t) => t.valor === atual)) selTipo.value = atual;
    modoReserva();
  }

  fetch("api/eventos.php", { headers: { Accept: "application/json" } })
    .then((r) => r.json())
    .then((data) => {
      if (!data || !data.ok || !Array.isArray(data.eventos)) return;
      preencherTipos(data.tipos);
      if (!data.eventos.length) {
        section.hidden = true;
        return;
      }
      wrap.replaceChildren(...data.eventos.map(card));
      wrap.classList.toggle("eventos-feature__wrap--solo", data.eventos.length === 1);
    })
    .catch(() => { /* prévia estática: mantém os cards fixos */ });
})();
