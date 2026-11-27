// Menu mobile, destaque do menu conforme a rolagem e animação de entrada.

(function () {
  const botao = document.querySelector('.menu-toggle');
  const menu = document.getElementById('menu');
  const links = document.querySelectorAll('nav a');

  // Menu mobile (abre/fecha, fecha ao escolher um link ou apertar Esc)
  function alternarMenu(abrir) {
    menu.classList.toggle('aberto', abrir);
    botao.setAttribute('aria-expanded', String(abrir));
    botao.setAttribute('aria-label', abrir ? 'Fechar menu' : 'Abrir menu');
  }
  botao.addEventListener('click', () => alternarMenu(botao.getAttribute('aria-expanded') !== 'true'));
  links.forEach(a => a.addEventListener('click', () => alternarMenu(false)));
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && menu.classList.contains('aberto')) {
      alternarMenu(false);
      botao.focus();
    }
  });

  // "Aberto agora": usa sempre o horário de São Paulo, não o do visitante.
  // Dias: 0 = domingo ... 6 = sábado. Horas em formato 24h.
  const HORARIOS = {
    2: [8, 18], 3: [8, 18], 4: [8, 18], 5: [8, 18], // terça a sexta
    6: [8, 13]                                      // sábado
  };
  const NOMES_DIAS = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
  const rotulo = h => String(h).padStart(2, '0') + 'h';

  function agoraEmSaoPaulo() {
    const partes = new Intl.DateTimeFormat('en-US', {
      timeZone: 'America/Sao_Paulo', weekday: 'short', hour: 'numeric', minute: 'numeric', hourCycle: 'h23'
    }).formatToParts(new Date());
    const pega = tipo => partes.find(p => p.type === tipo).value;
    const dia = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(pega('weekday'));
    return { dia, horas: Number(pega('hour')) + Number(pega('minute')) / 60 };
  }

  function atualizarStatus() {
    const el = document.getElementById('status-aberto');
    if (!el) return;
    const { dia, horas } = agoraEmSaoPaulo();
    const hoje = HORARIOS[dia];
    let texto, aberto = false;

    if (hoje && horas >= hoje[0] && horas < hoje[1]) {
      aberto = true;
      texto = 'Aberto agora · fecha às ' + rotulo(hoje[1]);
    } else {
      // Procura o próximo dia (ou o resto de hoje) em que a clínica abre
      for (let i = 0; i <= 7; i++) {
        const d = (dia + i) % 7;
        const h = HORARIOS[d];
        if (!h || (i === 0 && horas >= h[0])) continue;
        const quando = i === 0 ? 'hoje' : i === 1 ? 'amanhã' : NOMES_DIAS[d];
        texto = 'Fechado agora · abre ' + quando + ' às ' + rotulo(h[0]);
        break;
      }
    }
    el.textContent = texto;
    el.classList.toggle('aberto', aberto);
  }
  atualizarStatus();
  setInterval(atualizarStatus, 60000);

  if (!('IntersectionObserver' in window)) return;

  // Destaca no menu a seção visível
  const secoes = [...links].map(a => document.querySelector(a.getAttribute('href')));
  const observaSecao = new IntersectionObserver(entradas => entradas.forEach(e => {
    if (!e.isIntersecting) return;
    links.forEach(a => {
      const ativo = a.getAttribute('href') === '#' + e.target.id;
      a.classList.toggle('ativo', ativo);
      if (ativo) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
    });
  }), { rootMargin: '-40% 0px -55% 0px' });
  secoes.forEach(s => s && observaSecao.observe(s));

  // Aparece suavemente ao rolar (sem JS o conteúdo fica visível normalmente)
  const revelar = new IntersectionObserver(entradas => entradas.forEach(e => {
    if (e.isIntersecting) {
      e.target.classList.add('visivel');
      revelar.unobserve(e.target);
    }
  }), { threshold: 0.15 });
  document.querySelectorAll('.sobre .container, .card, .contato-grid').forEach(el => {
    el.classList.add('revelar');
    revelar.observe(el);
  });
})();
