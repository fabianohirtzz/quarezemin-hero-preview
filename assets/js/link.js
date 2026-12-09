/*
 * Link da bio (/link). Completa a página com o painel:
 * contato e horários (Configurações), próximo evento, rótulos premiados e a nota do Google.
 * Sem API, a página segue com o conteúdo escrito no HTML.
 */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));

  // Ano do rodapé
  $$('[data-ano]').forEach((n) => { n.textContent = String(new Date().getFullYear()); });

  // Links para o site levam a origem da visita (Instagram, bio)
  const UTM = { utm_source: 'instagram', utm_medium: 'link', utm_campaign: 'bio' };
  $$('a[href^="/"]').forEach((a) => {
    const url = new URL(a.getAttribute('href'), location.origin);
    Object.entries(UTM).forEach(([k, v]) => url.searchParams.set(k, v));
    a.href = url.pathname + url.search + url.hash;
  });

  const json = (url) => fetch(url, { headers: { Accept: 'application/json' } })
    .then((r) => (r.ok ? r.json() : Promise.reject(r.status)));
  const tag = (nome, classe, texto) => {
    const n = document.createElement(nome);
    if (classe) n.className = classe;
    if (texto != null) n.textContent = texto;
    return n;
  };
  const svgUse = (id) => {
    const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    s.setAttribute('aria-hidden', 'true');
    const u = document.createElementNS('http://www.w3.org/2000/svg', 'use');
    u.setAttribute('href', `#${id}`);
    s.append(u);
    return s;
  };

  // Contato e horários: Configurações > Contato e endereço / Datas e lotação
  json('/api/horarios.php').then((d) => {
    if (!d || !d.ok) return;
    const c = d.contato || {};
    if (c.whatsapp) {
      $$('a[data-wa]').forEach((a) => {
        a.href = `https://api.whatsapp.com/send?phone=${c.whatsapp}&text=${encodeURIComponent(a.dataset.wa)}`;
      });
    }
    ['endereco', 'cidade'].forEach((k) => {
      if (c[k]) $$(`[data-contato="${k}"]`).forEach((n) => { n.textContent = c[k]; });
    });
    const ref = $('[data-contato="referencia"]');
    if (ref && c.referencia) { ref.textContent = c.referencia; ref.hidden = false; }
    if (c.mapa) $$('a[data-contato="mapa"]').forEach((a) => { a.href = c.mapa; });
    if (c.instagram) $$('a[data-contato="instagram"]').forEach((a) => { a.href = c.instagram; });

    const lista = $('[data-horarios]');
    if (lista && Array.isArray(d.horarios) && d.horarios.length) {
      lista.replaceChildren(...d.horarios.map((h) => {
        const linha = tag('div');
        linha.append(tag('dt', '', h.dias), tag('dd', '', h.horas));
        return linha;
      }));
    }
  }).catch(() => {});

  // Próximo evento publicado
  json('/api/eventos.php').then((d) => {
    const ev = d && d.ok && d.eventos && d.eventos[0];
    const card = $('.lk-evento');
    if (!ev || !card) return;
    const img = $('img', card);
    img.src = ev.foto;
    const titulo = $('[data-evento="titulo"]', card);
    const [primeira, ...resto] = String(ev.titulo).split(' ');
    titulo.replaceChildren(tag('em', '', primeira), resto.length ? ' ' + resto.join(' ') : '');
    $('[data-evento="meta"]', card).textContent = [ev.data_card, ev.horario].filter(Boolean).join(' · ');
    card.setAttribute('aria-label', `Próximo evento: ${ev.titulo}, ${ev.data_card}`);
    card.hidden = false;
  }).catch(() => {});

  // Os premiados: rótulos com medalha no cadastro de produtos
  json('/api/produtos.php').then((d) => {
    const bloco = $('.lk-premiados');
    const trilho = bloco && $('.lk-premiados__trilho', bloco);
    if (!trilho || !d || !d.ok || !Array.isArray(d.produtos)) return;
    const ordemMetal = { ouro: 0, prata: 1, bronze: 2 };
    const melhor = (p) => (p.premios || []).slice().sort((a, b) =>
      (ordemMetal[a.metal] ?? 3) - (ordemMetal[b.metal] ?? 3) || String(b.ano).localeCompare(String(a.ano)))[0];
    const premiados = d.produtos.filter((p) => (p.premios || []).length && p.foto).slice(0, 8);
    if (!premiados.length) return;
    trilho.replaceChildren(...premiados.map((p) => {
      const pr = melhor(p);
      const a = tag('a', 'lk-garrafa');
      a.href = `/${p.href}?utm_source=instagram&utm_medium=link&utm_campaign=bio`;
      a.setAttribute('role', 'listitem');
      a.setAttribute('aria-label', `${p.nome}, ${pr.label}`);
      const caixa = tag('span', 'lk-garrafa__img');
      const img = new Image();
      img.src = `/${p.foto}`;
      img.alt = '';
      img.loading = 'lazy';
      const selo = tag('span', `lk-garrafa__selo lk-garrafa__selo--${pr.metal}`);
      selo.append(svgUse('i-medalha'), `${pr.metal.charAt(0).toUpperCase()}${pr.metal.slice(1)}${pr.ano ? ` ${pr.ano}` : ''}`);
      caixa.append(img, selo);
      a.append(caixa, tag('span', 'lk-garrafa__nome', p.nome));
      return a;
    }));
    bloco.hidden = false;
  }).catch(() => {});

  // Avaliação: abre direto a janela de avaliar quando o link está cadastrado no painel
  json('/api/avaliacoes.php').then((d) => {
    if (!d || !d.ok) return;
    const link = $('a[data-link="avaliar"]');
    if (link && (d.avaliar || d.link)) link.href = d.avaliar || d.link;
    const nota = $('[data-link="nota"]');
    if (nota && d.nota) nota.textContent = `Avaliar · ${d.nota}`;
  }).catch(() => {});
})();
