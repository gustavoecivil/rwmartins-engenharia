/* Assistente RW Martins: conversa guiada por botões que termina no WhatsApp certo.
   Não usa servidor nem IA, então não tem custo e não "inventa" resposta. */
(() => {
  const WA = { engenharia: '5531986667444', escritorio: '5531984010073' };
  const wa = (num, txt) => `https://wa.me/${num}?text=${encodeURIComponent(txt)}`;
  const naPaginaServicos = /servicos\.html/.test(location.pathname);

  const css = `
  .rwc-fab{position:fixed;right:max(16px,calc(50vw - 214px));bottom:22px;z-index:50;display:flex;align-items:center;gap:8px;
    padding:12px 16px 12px 13px;border:0;border-radius:999px;cursor:pointer;font:700 14px "Montserrat",system-ui,sans-serif;color:#1b1405;
    background:linear-gradient(135deg,#e9c869,#d6ad4c 55%,#b8913a);box-shadow:0 10px 30px rgba(0,0,0,.4)}
  .rwc-fab svg{width:22px;height:22px}
  .rwc-fab.lift{bottom:92px}
  .rwc-panel{position:fixed;z-index:60;right:max(0px,calc(50vw - 230px));bottom:0;width:min(100vw,460px);height:min(86vh,640px);
    display:flex;flex-direction:column;background:#0c1729;border:1px solid rgba(255,255,255,.1);border-radius:22px 22px 0 0;
    box-shadow:0 -20px 60px rgba(0,0,0,.5);transform:translateY(105%);transition:transform .3s cubic-bezier(.2,.8,.2,1);
    font-family:"Montserrat",system-ui,sans-serif;color:#fff}
  .rwc-panel.on{transform:none}
  .rwc-head{display:flex;align-items:center;gap:12px;padding:14px 16px;border-bottom:1px solid rgba(255,255,255,.09)}
  .rwc-head img{width:38px;height:38px;border-radius:50%;background:#13233a;box-shadow:0 0 0 4px #475e88;object-fit:contain;padding:5px}
  .rwc-head b{display:block;font-size:14.5px}.rwc-head small{display:block;font-size:12px;color:#9aa3b2;margin-top:2px}
  .rwc-x{margin-left:auto;width:36px;height:36px;border-radius:50%;border:1px solid rgba(255,255,255,.12);background:none;color:#fff;font-size:20px;cursor:pointer}
  .rwc-body{flex:1;overflow-y:auto;padding:16px;display:flex;flex-direction:column;gap:10px}
  .rwc-msg{max-width:85%;padding:11px 14px;border-radius:16px;font-size:14.5px;line-height:1.5;animation:rwcin .25s ease}
  .rwc-bot{align-self:flex-start;background:#13233a;border-top-left-radius:4px;color:#d5d9e0}
  .rwc-me{align-self:flex-end;background:#e9c869;color:#1b1405;border-top-right-radius:4px;font-weight:600}
  .rwc-opts{display:flex;flex-wrap:wrap;gap:8px;margin-top:2px}
  .rwc-opt{padding:10px 14px;border-radius:999px;border:1px solid rgba(233,200,105,.45);background:none;color:#e9c869;
    font:600 13.5px "Montserrat",system-ui,sans-serif;cursor:pointer;text-decoration:none}
  .rwc-opt.main{background:linear-gradient(135deg,#e9c869,#b8913a);color:#1b1405;border:0}
  .rwc-form{display:flex;gap:8px;padding:12px 14px calc(12px + env(safe-area-inset-bottom));border-top:1px solid rgba(255,255,255,.09)}
  .rwc-form input{flex:1;min-width:0;padding:13px 14px;border-radius:12px;border:1px solid rgba(255,255,255,.14);background:#13233a;color:#fff;font:500 15px "Montserrat",system-ui,sans-serif}
  .rwc-form button{padding:0 16px;border-radius:12px;border:0;background:#e9c869;color:#1b1405;font:700 14px "Montserrat",system-ui,sans-serif;cursor:pointer}
  .rwc-form[hidden]{display:none}
  @keyframes rwcin{from{opacity:0;transform:translateY(6px)}}
  @media (prefers-reduced-motion:reduce){.rwc-panel{transition:none}.rwc-msg{animation:none}}
  @media print{.rwc-fab,.rwc-panel{display:none!important}}`;
  document.head.insertAdjacentHTML('beforeend', `<style>${css}</style>`);

  const chatIcon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 21l1.9-5.4A8 8 0 1 1 21 12z"/></svg>';
  const fab = document.createElement('button');
  fab.className = 'rwc-fab' + (naPaginaServicos ? ' lift' : '');
  fab.type = 'button';
  fab.innerHTML = chatIcon + 'Fale com a RW';
  if (naPaginaServicos) fab.style.display = 'none'; // lá o botão "Pedir orçamento" já abre a conversa

  const panel = document.createElement('div');
  panel.className = 'rwc-panel';
  panel.setAttribute('role', 'dialog');
  panel.setAttribute('aria-label', 'Assistente RW Martins Engenharia');
  panel.innerHTML = `
    <div class="rwc-head"><img src="assets/logo.png" alt=""><div><b>Assistente RW Martins</b><small>Responde na hora · atendimento pelo WhatsApp</small></div>
      <button class="rwc-x" type="button" aria-label="Fechar">×</button></div>
    <div class="rwc-body" aria-live="polite"></div>
    <form class="rwc-form" hidden><input type="text" autocomplete="name" placeholder="Digite aqui" aria-label="Sua resposta"><button>Enviar</button></form>`;
  document.body.append(fab, panel);

  const body = panel.querySelector('.rwc-body');
  const form = panel.querySelector('.rwc-form');
  const input = form.querySelector('input');
  let dados = {}, aoResponder = null, iniciado = false;

  const rolar = () => body.scrollTo({ top: body.scrollHeight, behavior: 'smooth' });
  const bot = (txt) => new Promise((ok) => setTimeout(() => {
    const m = document.createElement('div'); m.className = 'rwc-msg rwc-bot'; m.innerHTML = txt; body.append(m); rolar(); ok();
  }, 380));
  const eu = (txt) => { const m = document.createElement('div'); m.className = 'rwc-msg rwc-me'; m.textContent = txt; body.append(m); rolar(); };
  const opcoes = (lista) => {
    const box = document.createElement('div'); box.className = 'rwc-opts';
    lista.forEach(([rotulo, acao, principal]) => {
      const el = document.createElement(typeof acao === 'string' ? 'a' : 'button');
      el.className = 'rwc-opt' + (principal ? ' main' : '');
      el.textContent = rotulo;
      if (typeof acao === 'string') { el.href = acao; if (acao.startsWith('http')) { el.target = '_blank'; el.rel = 'noopener'; } }
      else { el.type = 'button'; el.onclick = () => { box.remove(); eu(rotulo); acao(rotulo); }; }
      box.append(el);
    });
    body.append(box); rolar();
  };
  const perguntar = (placeholder, cb) => { form.hidden = false; input.placeholder = placeholder; input.value = ''; aoResponder = cb; setTimeout(() => input.focus(), 50); };
  form.addEventListener('submit', (e) => {
    e.preventDefault(); const v = input.value.trim(); if (!v) return;
    form.hidden = true; eu(v); const cb = aoResponder; aoResponder = null; cb && cb(v);
  });

  async function inicio() {
    dados = {};
    await bot('Olá! 👋 Sou o assistente da <b>RW Martins Engenharia</b>, no mercado desde 1998. Como posso ajudar?');
    opcoes([
      ['Pedir orçamento', orcamento, true],
      ['Ver serviços', servicos],
      ['Sou de órgão público', publico],
      ['Falar com o escritório', escritorio],
    ]);
  }

  async function orcamento() {
    await bot('Ótimo! Que tipo de serviço você precisa?');
    opcoes(['Reforma', 'Construção', 'Pavimentação e drenagem', 'Manutenção predial', 'Outro'].map((t) => [t, async (r) => {
      dados.servico = r;
      await bot('E onde fica a obra?');
      opcoes(['Belo Horizonte', 'Região Metropolitana', 'Outra cidade'].map((l) => [l, async (r2) => {
        dados.local = r2;
        await bot('Conte em poucas palavras o que precisa ser feito (ex.: reforma de cozinha, cobertura de quadra).');
        perguntar('Descreva a obra', async (d) => {
          dados.descricao = d;
          await bot('Para finalizar, qual é o seu nome?');
          perguntar('Seu nome', async (n) => { dados.nome = n; await fechar(); });
        });
      }]));
    }]));
  }

  async function fechar() {
    const txt = `Olá! Sou ${dados.nome} e gostaria de um orçamento.\n` +
      `• Serviço: ${dados.servico}\n• Local: ${dados.local}\n• O que precisa: ${dados.descricao}\n(enviado pelo cartão digital)`;
    await bot(`Obrigado, ${dados.nome.split(' ')[0]}! Já deixei sua mensagem pronta. É só tocar abaixo e enviar no WhatsApp da nossa engenharia.`);
    opcoes([['Enviar no WhatsApp', wa(WA.engenharia, txt), true], ['Recomeçar', () => { body.innerHTML = ''; inicio(); }]]);
  }

  async function servicos() {
    await bot('Fazemos <b>reformas</b>, <b>construção</b>, <b>pavimentação e drenagem</b>, <b>manutenção predial</b> e <b>gerenciamento de obras</b>. Já atendemos escolas, postos de saúde, universidades e shoppings em BH e região.');
    opcoes([['Ver página de serviços', 'servicos.html'], ['Pedir orçamento', orcamento, true]]);
  }

  async function publico() {
    await bot('Atendemos prefeituras, governo do estado e órgãos públicos, principalmente em escolas, postos de saúde e praças. Para editais e licitações, fale direto com a engenharia:');
    opcoes([
      ['WhatsApp Engenharia', wa(WA.engenharia, 'Olá! Represento um órgão público e gostaria de falar sobre uma obra/licitação.'), true],
      ['E-mail de licitações', 'mailto:licitacao.rw@gmail.com'],
    ]);
  }

  async function escritorio() {
    await bot('Claro! O escritório atende pelo WhatsApp (31) 98401-0073.');
    opcoes([['Abrir conversa', wa(WA.escritorio, 'Olá! Vim pelo cartão digital da RW Martins Engenharia.'), true], ['Voltar ao início', () => { body.innerHTML = ''; inicio(); }]]);
  }

  const abrir = (fluxo) => {
    panel.classList.add('on'); fab.style.visibility = 'hidden';
    if (fluxo === 'orcamento' && !iniciado) { iniciado = true; bot('Olá! 👋 Vamos montar seu pedido de orçamento.').then(orcamento); return; }
    if (!iniciado) { iniciado = true; inicio(); }
  };
  const fecharPainel = () => { panel.classList.remove('on'); fab.style.visibility = ''; };
  fab.addEventListener('click', () => abrir());
  panel.querySelector('.rwc-x').addEventListener('click', fecharPainel);
  document.querySelectorAll('[data-chat]').forEach((b) => b.addEventListener('click', () => abrir(b.dataset.chat)));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') fecharPainel(); });
})();
