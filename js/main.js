(function () {
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Mobile menu
  const navToggle = document.querySelector('.nav-toggle');
  const mobileMenu = document.getElementById('mobile-menu');
  if (navToggle && mobileMenu) {
    navToggle.addEventListener('click', () => {
      const isOpen = navToggle.getAttribute('aria-expanded') === 'true';
      navToggle.setAttribute('aria-expanded', String(!isOpen));
      mobileMenu.hidden = isOpen;
    });

    mobileMenu.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        navToggle.setAttribute('aria-expanded', 'false');
        mobileMenu.hidden = true;
      });
    });
  }

  // Scroll-linked Sunset Highlight under Header
  const headerSunset = document.getElementById('headerSunset');
  if (headerSunset && !prefersReduced) {
    let scrollRaf = false;
    const syncSunset = () => {
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const pct = Math.min(100, Math.max(0, (window.scrollY / max) * 100));
      headerSunset.style.setProperty('--scroll-pos', `${pct.toFixed(1)}%`);
      scrollRaf = false;
    };
    window.addEventListener(
      'scroll',
      () => {
        if (scrollRaf) return;
        scrollRaf = true;
        requestAnimationFrame(syncSunset);
      },
      { passive: true }
    );
    syncSunset();
  }

  // Manifesto directional slider (Emil-style interruptible state swap)
  const sliderEl = document.getElementById('manifestoSlider');
  if (sliderEl) {
    const slides = Array.from(sliderEl.querySelectorAll('.slider-slide'));
    const dots = Array.from(sliderEl.querySelectorAll('.slider-dot'));
    const prevBtn = document.getElementById('sliderPrev');
    const nextBtn = document.getElementById('sliderNext');
    let current = 0;
    let timer = null;

    function goTo(index) {
      const nextIdx = ((index % slides.length) + slides.length) % slides.length;
      if (nextIdx === current) return;
      const forward = index > current || (current === slides.length - 1 && index === 0);

      slides.forEach((s, i) => {
        s.classList.remove('is-active', 'is-prev');
        if (i === current && forward) s.classList.add('is-prev');
        if (i === nextIdx) s.classList.add('is-active');
      });

      dots.forEach((d, i) => {
        const active = i === nextIdx;
        d.classList.toggle('is-active', active);
        d.setAttribute('aria-selected', String(active));
      });
      current = nextIdx;
    }

    function startAuto() {
      if (prefersReduced || slides.length < 2) return;
      stopAuto();
      timer = setInterval(() => goTo(current + 1), 4200);
    }

    function stopAuto() {
      if (timer) {
        clearInterval(timer);
        timer = null;
      }
    }

    if (prevBtn) prevBtn.addEventListener('click', () => { goTo(current - 1); startAuto(); });
    if (nextBtn) nextBtn.addEventListener('click', () => { goTo(current + 1); startAuto(); });
    dots.forEach((dot, i) => dot.addEventListener('click', () => { goTo(i); startAuto(); }));

    sliderEl.addEventListener('mouseenter', stopAuto);
    sliderEl.addEventListener('mouseleave', startAuto);
    startAuto();
  }

  // Interactive Conditions Editorial Index
  const conditionRows = Array.from(document.querySelectorAll('[data-cond]'));
  const previewVisual = document.getElementById('previewVisual');
  const previewBody = document.getElementById('previewBody');
  const previewTag = document.getElementById('previewTag');
  const previewTitle = document.getElementById('previewTitle');
  const previewBullets = document.getElementById('previewBullets');
  const previewCta = document.getElementById('previewCta');

  const CONDITIONS_DATA = {
    vascular: {
      tag: 'Urgência vascular',
      title: 'Oclusão vascular e isquemia',
      img: 'assets/complications-grid-a.jpg',
      pos: '0% 0%',
      bullets: [
        'Hialuronidase guiada em alta precisão',
        'Suporte de perfusão e proteção da viabilidade da pele',
      ],
      msg: 'Olá, gostaria de avaliar um caso de oclusão vascular com o Dr. Marcelo Pompeu.',
    },
    nodulos: {
      tag: 'Diagnóstico de depósitos',
      title: 'Nódulos, biofilme e granulomas',
      img: 'assets/complications-grid-a.jpg',
      pos: '100% 100%',
      bullets: [
        'Diferenciação entre reação inflamatória tardia e biofilme',
        'Remoção ou controle de bioestimuladores e PMMA',
      ],
      msg: 'Olá, gostaria de avaliar nódulos ou granulomas com o Dr. Marcelo Pompeu.',
    },
    migracao: {
      tag: 'Dissolução seletiva',
      title: 'Migração, assimetrias e efeito Tyndall',
      img: 'assets/complications-grid-a.jpg',
      pos: '100% 0%',
      bullets: [
        'Dissolução precisa em lábios, olheiras e terço médio',
        'Correção sem deformar o contorno natural do rosto',
      ],
      msg: 'Olá, gostaria de avaliar migração de preenchedor ou efeito Tyndall com o Dr. Marcelo Pompeu.',
    },
    laser: {
      tag: 'Reparo térmico e pigmentar',
      title: 'Queimaduras pós-laser e manchas',
      img: 'assets/complications-grid-b.jpg',
      pos: '0% 100%',
      bullets: [
        'Proteção imediata da barreira cutânea pós-lesão térmica',
        'Controle de hiperpigmentação pós-inflamatória resistente',
      ],
      msg: 'Olá, gostaria de avaliar queimadura ou mancha pós-laser com o Dr. Marcelo Pompeu.',
    },
    cicatrizes: {
      tag: 'Cirurgia reparadora',
      title: 'Cicatrizes, queloides e fibroses',
      img: 'assets/complications-grid-c.jpg',
      pos: '0% 0%',
      bullets: [
        'Tratamento combinado de cicatrizes hipertróficas e queloides',
        'Reabilitação funcional e estética de fibroses complexas',
      ],
      msg: 'Olá, gostaria de avaliar cicatriz ou fibrose com o Dr. Marcelo Pompeu.',
    },
    segunda: {
      tag: 'Parecer especializado',
      title: 'Segunda opinião técnica',
      img: 'assets/complications-grid-b.jpg',
      pos: '100% 100%',
      bullets: [
        'Avaliação imparcial para procedimentos feitos em outro serviço',
        'Planejamento seguro antes de qualquer nova intervenção',
      ],
      msg: 'Olá, gostaria de agendar uma segunda opinião médica com o Dr. Marcelo Pompeu.',
    },
  };

  let activeCond = 'vascular';
  let swapTimer = null;

  function selectCondition(key) {
    if (key === activeCond || !CONDITIONS_DATA[key]) return;
    activeCond = key;
    const data = CONDITIONS_DATA[key];

    conditionRows.forEach((row) => {
      const isMatch = row.dataset.cond === key;
      row.classList.toggle('is-active', isMatch);
      row.setAttribute('aria-selected', String(isMatch));
    });

    if (prefersReduced) {
      previewVisual.style.backgroundImage = `url('${data.img}')`;
      previewVisual.style.backgroundPosition = data.pos;
      previewTag.textContent = data.tag;
      previewTitle.textContent = data.title;
      previewBullets.innerHTML = data.bullets.map((b) => `<li>${b}</li>`).join('');
      previewCta.href = `https://api.whatsapp.com/send?phone=5561985493951&text=${encodeURIComponent(data.msg)}`;
      return;
    }

    clearTimeout(swapTimer);
    previewBody.classList.add('is-swapping');
    previewVisual.classList.add('is-swapping');

    swapTimer = setTimeout(() => {
      previewVisual.style.backgroundImage = `url('${data.img}')`;
      previewVisual.style.backgroundPosition = data.pos;
      previewTag.textContent = data.tag;
      previewTitle.textContent = data.title;
      previewBullets.innerHTML = data.bullets.map((b) => `<li>${b}</li>`).join('');
      previewCta.href = `https://api.whatsapp.com/send?phone=5561985493951&text=${encodeURIComponent(data.msg)}`;
      previewBody.classList.remove('is-swapping');
      previewVisual.classList.remove('is-swapping');
    }, 110);
  }

  conditionRows.forEach((row) => {
    row.addEventListener('click', () => selectCondition(row.dataset.cond));
    row.addEventListener('mouseenter', () => {
      if (window.matchMedia('(hover: hover)').matches) {
        selectCondition(row.dataset.cond);
      }
    });
  });

  // Interactive clinical triage (WhatsApp) with subtle state transition
  const symptomButtons = Array.from(document.querySelectorAll('[data-symptom]'));
  const timingButtons = Array.from(document.querySelectorAll('[data-timing]'));
  const triageResult = document.getElementById('triageResult');
  const priorityEl = document.getElementById('triage-priority');
  const summaryEl = document.getElementById('triage-summary');
  const conductEl = document.getElementById('triage-conduct');
  const examEl = document.getElementById('triage-exam');
  const ctaEl = document.getElementById('triage-cta');

  const state = { symptom: 'vascular', timing: 'agudo' };
  const symptomLabels = {
    vascular: 'Dor intensa, palidez ou mancha arroxeada',
    nodulo: 'Caroço, nódulo ou endurecimento local',
    assimetria: 'Excesso, inchaço persistente ou migração',
    queimadura: 'Ferida, crosta ou mancha pós-laser/peeling',
  };
  const timingLabels = {
    agudo: 'Últimas 72 horas',
    subagudo: 'Entre 4 dias e 4 semanas',
    tardio: 'Mais de 1 mês',
  };

  const triageMatrix = {
    vascular: {
      agudo: {
        priority: 'Prioridade imediata: atendimento no mesmo dia',
        summary:
          'Sinais agudos como dor desproporcional, livedo ou palidez nas primeiras 72 horas sugerem comprometimento vascular e exigem avaliação presencial rápida para reversão.',
        conduct:
          'Não aplicar gelo, evitar compressão local e manter a área fotografada para registro evolutivo até a consulta.',
        exam: 'Exame clínico vascular e mapeamento do plano subcutâneo para conduta imediata.',
      },
      subagudo: {
        priority: 'Prioridade alta: avaliação em até 24 horas',
        summary:
          'Alterações de cor persistentes, crostas ou dor após o quarto dia podem indicar isquemia em evolução ou sofrimento tecidual que ainda se beneficia de suporte direcionado.',
        conduct:
          'Não manipular crostas e não aplicar pomadas sem prescrição. Levar registro fotográfico da evolução desde o procedimento.',
        exam: 'Avaliação vascular cutânea e suporte de perfusão local.',
      },
      tardio: {
        priority: 'Avaliação reparadora programada',
        summary:
          'Após um mês de um evento vascular ou alteração isquêmica, o foco passa a ser o reparo cicatricial, controle de eritema residual e recuperação da textura cutânea.',
        conduct:
          'Evitar exposição solar direta sobre a área afetada e reunir informações sobre o produto originalmente aplicado.',
        exam: 'Mapeamento de plano subcutâneo e planejamento reparador.',
      },
    },
    nodulo: {
      agudo: {
        priority: 'Avaliação prioritária: em até 48 horas',
        summary:
          'Nódulos endurecidos precoces podem decorrer de acúmulo superficial de produto, hematoma organizado ou início de reação inflamatória.',
        conduct:
          'Evitar massagear por conta própria caso haja dor, calor ou vermelhidão local.',
        exam: 'Avaliação dermatológica para diferenciar hematoma, edema ou depósito.',
      },
      subagudo: {
        priority: 'Avaliação diagnóstica programada',
        summary:
          'Caroços que persistem após a segunda semana exigem diferenciação entre depósito mal posicionado, reação inflamatória tardia ou biofilme.',
        conduct:
          'Se houver calor local, febre ou saída de secreção, sinalize no contato para antecipação de horário.',
        exam: 'Mapeamento anatômico para identificar o tipo de substância e profundidade.',
      },
      tardio: {
        priority: 'Avaliação diagnóstica programada',
        summary:
          'Nódulos tardios após meses ou anos costumam estar ligados a reação granulomatosa, biofilme ou migração de bioestimuladores e polímeros.',
        conduct:
          'Reunir, se possível, o histórico de todos os procedimentos realizados na região nos últimos anos.',
        exam: 'Avaliação de alta precisão para distinguir ácido hialurônico, bioestimuladores ou PMMA.',
      },
    },
    assimetria: {
      agudo: {
        priority: 'Avaliação de acompanhamento: 5 a 7 dias',
        summary:
          'Inchaço assimétrico nas primeiras 72 horas frequentemente reflete edema pós-procedimento. Caso não haja dor intensa ou mudança de cor, aguarda-se a acomodação inicial antes de intervir.',
        conduct:
          'Observar evolução nas próximas 48 horas. Se surgir dor forte ou mancha esbranquiçada/arroxeada, mude a seleção para sinal vascular.',
        exam: 'Avaliação clínica comparativa caso o edema persista.',
      },
      subagudo: {
        priority: 'Avaliação diagnóstica programada',
        summary:
          'Persistência de volume excessivo, efeito Tyndall (tom azulado em olheiras) ou deslocamento após a regressão do edema indica necessidade de ajuste guiado.',
        conduct:
          'Levar fotos anteriores ao procedimento para comparação precisa de proporções.',
        exam: 'Mapeamento anatômico para localizar o plano exato do preenchedor.',
      },
      tardio: {
        priority: 'Avaliação para dissolução seletiva',
        summary:
          'Preenchedores migrados ou acumulados ao longo do tempo podem ser dissolvidos de forma seletiva e controlada, sem necessidade de remover todo o volume facial.',
        conduct:
          'Evitar novos preenchimentos sobre a área antes da limpeza e reorganização tecidual.',
        exam: 'Avaliação dermatológica para quantificar depósitos residuais.',
      },
    },
    queimadura: {
      agudo: {
        priority: 'Prioridade alta: atendimento em até 24 horas',
        summary:
          'Lesões térmicas, bolhas ou crostas extensas após laser, jato de plasma ou peeling profundo exigem proteção imediata da barreira cutânea para prevenir infecção e cicatriz.',
        conduct:
          'Não estourar bolhas, não arrancar crostas e suspender ácidos ou maquiagem sobre a área.',
        exam: 'Dermatoscopia clínica e protocolo de reparação de barreira cutânea.',
      },
      subagudo: {
        priority: 'Avaliação prioritária: em até 72 horas',
        summary:
          'Entre 4 dias e 4 semanas, o manejo precoce reduz o risco de hiperpigmentação pós-inflamatória persistente e retração cicatricial.',
        conduct:
          'Manter fotoproteção física rigorosa e evitar qualquer novo procedimento térmico.',
        exam: 'Avaliação dermatoscópica de profundidade da lesão e plano despigmentante seguro.',
      },
      tardio: {
        priority: 'Avaliação reparadora programada',
        summary:
          'Manchas residuais, hipocromias ou cicatrizes tardias pós-queimadura demandam protocolo gradual para uniformização de tom e textura.',
        conduct:
          'Informar qual equipamento ou substância química foi utilizado na sessão original.',
        exam: 'Análise clínica de fototipo, profundidade cicatricial e resposta inflamatória.',
      },
    },
  };

  let triageTimer = null;
  function renderTriage(animateSwap) {
    const entry = triageMatrix[state.symptom]?.[state.timing];
    if (!entry) return;

    const applyText = () => {
      priorityEl.textContent = entry.priority;
      summaryEl.textContent = entry.summary;
      conductEl.textContent = entry.conduct;
      examEl.textContent = entry.exam;

      const text = encodeURIComponent(
        `Olá! Vim pela landing page do Dr. Marcelo Pompeu e fiz a triagem inicial:\n` +
          `• Sinal principal: ${symptomLabels[state.symptom]}\n` +
          `• Tempo decorrido: ${timingLabels[state.timing]}\n` +
          `• Prioridade indicada: ${entry.priority}\n\n` +
          `Gostaria de verificar disponibilidade de avaliação.`
      );
      ctaEl.href = `https://api.whatsapp.com/send?phone=5561985493951&text=${text}`;
    };

    if (!animateSwap || prefersReduced || !triageResult) {
      applyText();
      return;
    }

    clearTimeout(triageTimer);
    triageResult.classList.add('is-updating');
    triageTimer = setTimeout(() => {
      applyText();
      triageResult.classList.remove('is-updating');
    }, 90);
  }

  function bindGroup(buttons, key) {
    buttons.forEach((btn) => {
      btn.addEventListener('click', () => {
        if (state[key] === btn.dataset[key]) return;
        buttons.forEach((item) => {
          item.classList.remove('is-active');
          item.setAttribute('aria-pressed', 'false');
        });
        btn.classList.add('is-active');
        btn.setAttribute('aria-pressed', 'true');
        state[key] = btn.dataset[key];
        renderTriage(true);
      });
    });
  }

  bindGroup(symptomButtons, 'symptom');
  bindGroup(timingButtons, 'timing');
  renderTriage(false);
})();
