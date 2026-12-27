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
      title: 'Obstrução vascular',
      img: 'assets/case-vascular.jpg',
      pos: 'center',
      bullets: [
        'Hialuronidase guiada em alta precisão',
        'Suporte de perfusão para proteger a viabilidade da pele',
      ],
      msg: 'Olá, gostaria de avaliar um caso de obstrução vascular com o Dr. Marcelo Pompeu.',
    },
    infeccao: {
      tag: 'Alerta epidemiológico',
      title: 'Infecção pós-procedimento (abscesso)',
      img: 'assets/case-infeccao.jpg',
      pos: 'center',
      bullets: [
        'Investigação para epidemia de micobactérias (MNT-CR) e biofilme',
        'Cultura específica, drenagem segura e antibioticoterapia guiada',
      ],
      msg: 'Olá, gostaria de avaliar uma suspeita de infecção ou abscesso pós-procedimento com o Dr. Marcelo Pompeu.',
    },
    nodulos: {
      tag: 'Reações tardias',
      title: 'Nódulos dolorosos e duros pós-procedimento',
      img: 'assets/case-nodulos.jpg',
      pos: 'center',
      bullets: [
        'Avaliação de nódulos que surgem meses ou até anos após o procedimento',
        'Diferenciação por imagem entre granuloma, bioestimulador e preenchedor',
      ],
      msg: 'Olá, gostaria de avaliar nódulos dolorosos ou duros pós-procedimento com o Dr. Marcelo Pompeu.',
    },
    pdo: {
      tag: 'Remoção guiada',
      title: 'Fios de PDO (US e retirada com gancho)',
      img: 'assets/case-pdo.jpg',
      pos: 'center',
      bullets: [
        'Mapeamento exato por ultrassom (US) para localizar o fio',
        'Retirada minimamente invasiva com gancho, sem cicatrizes extensas',
      ],
      msg: 'Olá, gostaria de avaliar a retirada de fios de PDO com o Dr. Marcelo Pompeu.',
    },
    etip: {
      tag: 'Resposta imunológica',
      title: 'ETIP (Edema Tardio Intermitente e Persistente)',
      img: 'assets/case-etip.jpg',
      pos: 'center',
      bullets: [
        'Manejo do inchaço recorrente associado ao ácido hialurônico',
        'Controle inflamatório e definição segura sobre dissolução do produto',
      ],
      msg: 'Olá, gostaria de avaliar um quadro de ETIP com o Dr. Marcelo Pompeu.',
    },
    tyndall: {
      tag: 'Região periorbitária',
      title: 'Efeito Tyndall',
      img: 'assets/case-tyndall.jpg',
      pos: 'center',
      bullets: [
        'Correção do aspecto azulado ou acinzentado sob os olhos',
        'Dissolução seletiva do preenchedor aplicado em plano superficial',
      ],
      msg: 'Olá, gostaria de avaliar efeito Tyndall nas olheiras com o Dr. Marcelo Pompeu.',
    },
    hipercorrecao: {
      tag: 'Reversão proporcional',
      title: 'Hipercorreção de AH (exagero)',
      img: 'assets/case-hipercorrecao.jpg',
      pos: 'center',
      bullets: [
        'Reversão controlada do excesso de ácido hialurônico em lábios e face',
        'Devolução da leveza e das proporções naturais sem deformar',
      ],
      msg: 'Olá, gostaria de avaliar hipercorreção de ácido hialurônico com o Dr. Marcelo Pompeu.',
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
    infeccao: 'Abscesso, calor local ou secreção',
    nodulo: 'Nódulo duro, ETIP ou fio de PDO palpável',
    hipercorrecao: 'Excesso de AH ou efeito Tyndall',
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
          'Sinais agudos como dor desproporcional, livedo ou palidez nas primeiras 72 horas sugerem obstrução vascular e exigem avaliação presencial rápida para reversão.',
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
          'Após um mês de uma obstrução vascular, o foco passa a ser o reparo cicatricial, controle de eritema residual e recuperação da textura cutânea.',
        conduct:
          'Evitar exposição solar direta sobre a área afetada e reunir informações sobre o produto originalmente aplicado.',
        exam: 'Mapeamento de plano subcutâneo e planejamento reparador.',
      },
    },
    infeccao: {
      agudo: {
        priority: 'Prioridade alta: avaliação em até 24 horas',
        summary:
          'Vermelhidão progressiva, calor local ou formação precoce de abscesso exige investigação clínica antes do uso empírico de antibióticos comuns.',
        conduct:
          'Não espremer a lesão e não iniciar pomadas ou antibióticos por conta própria.',
        exam: 'Avaliação clínica e coleta direcionada caso haja indicação de cultura.',
      },
      subagudo: {
        priority: 'Avaliação prioritária: em até 48 horas',
        summary:
          'Entre 2 e 4 semanas, abscessos frios ou secreção persistente podem estar ligados à epidemia de micobactérias pós-procedimento estético, que não respondem a antibióticos comuns.',
        conduct:
          'Levar lista de medicações já usadas e informar exatamente qual procedimento foi realizado.',
        exam: 'Ultrassom local e solicitação de cultura específica para micobactérias (MNT-CR).',
      },
      tardio: {
        priority: 'Avaliação especializada para infecção tardia',
        summary:
          'Micobactérias de crescimento rápido e biofilmes podem surgir meses após o procedimento como nódulos ou fístulas persistentes.',
        conduct:
          'Reunir histórico do procedimento e evitar novas aplicações sobre a área.',
        exam: 'Investigação microbiológica específica e mapeamento por ultrassom.',
      },
    },
    nodulo: {
      agudo: {
        priority: 'Avaliação prioritária: em até 48 horas',
        summary:
          'Endurecimentos precoces ou fio de PDO palpável/superficial devem ser avaliados antes que evoluam para extrusão ou processo inflamatório.',
        conduct:
          'Evitar massagear ou tracionar a região caso haja dor ou sensibilidade local.',
        exam: 'Ultrassom de alta frequência para localizar o depósito ou trajeto do fio de PDO.',
      },
      subagudo: {
        priority: 'Avaliação diagnóstica programada',
        summary:
          'Nódulos dolorosos, ETIP inicial ou fios de PDO mal posicionados se beneficiam de mapeamento anatômico preciso.',
        conduct:
          'Se houver inchaço recorrente (ETIP) após quadros gripais ou vacinas, anote as datas para a consulta.',
        exam: 'Ultrassom dermatológico para planejar controle clínico ou retirada de fio com gancho.',
      },
      tardio: {
        priority: 'Avaliação diagnóstica programada',
        summary:
          'Nódulos dolorosos e duros meses ou anos após o procedimento exigem diferenciação entre granuloma, ETIP ou reação a bioestimuladores.',
        conduct:
          'Reunir, se possível, o histórico de todos os produtos e fios aplicados na região.',
        exam: 'Mapeamento por ultrassom para definir dissolução, controle de ETIP ou remoção guiada.',
      },
    },
    hipercorrecao: {
      agudo: {
        priority: 'Avaliação de acompanhamento: 5 a 7 dias',
        summary:
          'Nas primeiras 72 horas parte do volume pode ser edema pós-procedimento. Caso não haja dor intensa ou mudança de cor, aguarda-se a acomodação inicial.',
        conduct:
          'Observar evolução nas próximas 48 horas. Se surgir dor forte ou palidez, selecione obstrução vascular.',
        exam: 'Avaliação clínica comparativa caso o excesso persista.',
      },
      subagudo: {
        priority: 'Avaliação para dissolução seletiva',
        summary:
          'Hipercorreção de ácido hialurônico (exagero) ou efeito Tyndall azulado nas olheiras após regressão do edema têm indicação de reversão proporcional.',
        conduct:
          'Levar fotos anteriores ao procedimento para referência das proporções naturais.',
        exam: 'Mapeamento anatômico para aplicação seletiva de hialuronidase.',
      },
      tardio: {
        priority: 'Avaliação para dissolução seletiva',
        summary:
          'Exageros antigos de ácido hialurônico ou efeito Tyndall persistente podem ser revertidos com precisão sem perder a naturalidade do rosto.',
        conduct:
          'Evitar novos preenchimentos antes da reorganização do plano anatômico.',
        exam: 'Ultrassom dermatológico para quantificar depósitos de ácido hialurônico.',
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

  // Pause other videos when one starts playing
  const videos = Array.from(document.querySelectorAll('#videos video'));
  videos.forEach((vid) => {
    vid.addEventListener('play', () => {
      videos.forEach((other) => {
        if (other !== vid && !other.paused) other.pause();
      });
    });
  });

  // Hero complication rotator
  const heroRotator = document.getElementById('heroRotator');
  if (heroRotator) {
    const rotItems = Array.from(heroRotator.querySelectorAll('.hero-rotator-item'));
    if (rotItems.length > 1) {
      let rotIdx = 0;
      let rotTimer = null;

      const syncRotatorWidth = () => {
        const active = rotItems[rotIdx];
        if (!active) return;
        const padRight = parseFloat(getComputedStyle(heroRotator).paddingRight) || 0;
        const w = Math.ceil(active.getBoundingClientRect().width + padRight);
        heroRotator.style.width = `${w}px`;
      };

      const stepRotator = () => {
        const prev = rotItems[rotIdx];
        const nextIdx = (rotIdx + 1) % rotItems.length;
        const next = rotItems[nextIdx];

        prev.classList.remove('is-active');
        prev.classList.add('is-leaving');

        setTimeout(() => {
          prev.classList.remove('is-leaving');
          next.classList.remove('is-leaving');
          next.classList.add('is-active');
          rotIdx = nextIdx;
          syncRotatorWidth();
        }, 125);
      };

      const startRotator = () => {
        if (prefersReduced) return;
        clearInterval(rotTimer);
        rotTimer = setInterval(stepRotator, 2400);
      };

      syncRotatorWidth();
      if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(syncRotatorWidth);
      }
      window.addEventListener('resize', syncRotatorWidth);

      document.addEventListener('visibilitychange', () => {
        if (document.hidden) {
          clearInterval(rotTimer);
        } else {
          startRotator();
        }
      });

      startRotator();
    }
  }
})();
