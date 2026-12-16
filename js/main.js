(function () {
  const root = document.documentElement;
  root.classList.add('js-ready');

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  /* =========================================================
     1. Hero 4-Image Complication Carousel
     ========================================================= */
  const slides = Array.from(document.querySelectorAll('.hero-slide'));
  const pills = Array.from(document.querySelectorAll('.carousel-pill'));
  let activeSlide = 0;
  let carouselTimer = null;

  function showSlide(index) {
    if (!slides.length) return;
    activeSlide = ((index % slides.length) + slides.length) % slides.length;
    slides.forEach((s, i) => s.classList.toggle('is-active', i === activeSlide));
    pills.forEach((p, i) => {
      const isCurrent = i === activeSlide;
      p.classList.toggle('is-active', isCurrent);
      p.setAttribute('aria-selected', String(isCurrent));
    });
  }

  function startCarousel() {
    if (prefersReducedMotion || slides.length < 2) return;
    stopCarousel();
    carouselTimer = setInterval(() => showSlide(activeSlide + 1), 4200);
  }

  function stopCarousel() {
    if (carouselTimer) {
      clearInterval(carouselTimer);
      carouselTimer = null;
    }
  }

  pills.forEach((pill, i) => {
    pill.addEventListener('click', () => {
      showSlide(i);
      startCarousel();
    });
  });

  startCarousel();

  /* =========================================================
     2. Smooth Scroll Fade from Hero Carousel into the Site
     ========================================================= */
  const heroStage = document.getElementById('heroStage');
  const heroFadeVeil = document.getElementById('heroFadeVeil');
  const heroContent = document.getElementById('heroContent');

  function updateHeroScrollFade() {
    if (!heroStage || !heroFadeVeil || !heroContent) return;
    if (prefersReducedMotion) {
      heroFadeVeil.style.opacity = '0';
      heroContent.style.opacity = '1';
      heroContent.style.transform = 'none';
      return;
    }
    const h = Math.max(1, heroStage.offsetHeight);
    const progress = clamp(window.scrollY / (h * 0.72), 0, 1);
    heroFadeVeil.style.opacity = String(progress);
    heroContent.style.opacity = String(clamp(1 - progress * 1.25, 0, 1));
    heroContent.style.transform = `translateY(${progress * 28}px)`;
  }

  let rafPending = false;
  window.addEventListener(
    'scroll',
    () => {
      if (rafPending) return;
      rafPending = true;
      requestAnimationFrame(() => {
        updateHeroScrollFade();
        rafPending = false;
      });
    },
    { passive: true }
  );
  window.addEventListener('resize', updateHeroScrollFade);
  updateHeroScrollFade();

  /* =========================================================
     3. Section Reveal + Mobile Menu
     ========================================================= */
  const revealItems = Array.from(document.querySelectorAll('[data-reveal]'));
  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    revealItems.forEach((el) => el.classList.add('is-visible'));
  } else {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const siblings = Array.from(entry.target.parentElement?.querySelectorAll('[data-reveal]') || []);
          const index = Math.max(0, siblings.indexOf(entry.target));
          entry.target.style.transitionDelay = `${Math.min(index * 45, 180)}ms`;
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.01, rootMargin: '80px 0px 80px 0px' }
    );

    revealItems.forEach((el) => observer.observe(el));

    window.addEventListener('hashchange', () => {
      revealItems.forEach((el) => {
        const rect = el.getBoundingClientRect();
        if (rect.top < window.innerHeight + 120) {
          el.classList.add('is-visible');
          observer.unobserve(el);
        }
      });
    });
  }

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

  /* =========================================================
     4. Interactive Clinical Triage (WhatsApp)
     ========================================================= */
  const symptomButtons = Array.from(document.querySelectorAll('[data-symptom]'));
  const timingButtons = Array.from(document.querySelectorAll('[data-timing]'));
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

  function renderTriage() {
    const entry = triageMatrix[state.symptom]?.[state.timing];
    if (!entry) return;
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
  }

  function bindGroup(buttons, key) {
    buttons.forEach((btn) => {
      btn.addEventListener('click', () => {
        buttons.forEach((item) => {
          item.classList.remove('is-active');
          item.setAttribute('aria-pressed', 'false');
        });
        btn.classList.add('is-active');
        btn.setAttribute('aria-pressed', 'true');
        state[key] = btn.dataset[key];
        renderTriage();
      });
    });
  }

  bindGroup(symptomButtons, 'symptom');
  bindGroup(timingButtons, 'timing');
  renderTriage();
})();
