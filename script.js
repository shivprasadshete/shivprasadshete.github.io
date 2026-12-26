(() => {
  'use strict';

  /* =========================================================
     1. 3D NEURAL CONSTELLATION + CRIMSON EMBER CANVAS
     ========================================================= */
  const canvas = document.getElementById('bg-canvas');
  const ctx = canvas.getContext('2d');
  let nodes = [];
  const mouse = { x: window.innerWidth / 2, y: window.innerHeight / 2, active: false };

  function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }

  function createNodes() {
    const count = Math.min(85, Math.floor(window.innerWidth / 16));
    nodes = Array.from({ length: count }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      z: Math.random() * 1.4 + 0.4,
      vx: (Math.random() - 0.5) * 0.45,
      vy: -(Math.random() * 0.35 + 0.1),
      r: Math.random() * 2 + 0.8,
      hue: Math.random() > 0.3 ? '0, 229, 255' : '99, 102, 241'
    }));
  }

  function drawCanvas() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    for (let i = 0; i < nodes.length; i++) {
      const a = nodes[i];
      a.x += a.vx * a.z;
      a.y += a.vy * a.z;

      if (a.y < -15) { a.y = canvas.height + 15; a.x = Math.random() * canvas.width; }
      if (a.x < -15) a.x = canvas.width + 15;
      if (a.x > canvas.width + 15) a.x = -15;

      // Draw particle
      ctx.beginPath();
      ctx.arc(a.x, a.y, a.r * a.z, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${a.hue}, ${0.46 * a.z})`;
      ctx.fill();

      // Connect nearby nodes
      for (let j = i + 1; j < nodes.length; j++) {
        const b = nodes[j];
        const dx = a.x - b.x;
        const dy = a.y - b.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 124) {
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.strokeStyle = `rgba(0, 229, 255, ${(1 - dist / 124) * 0.16})`;
          ctx.lineWidth = 0.8;
          ctx.stroke();
        }
      }

      // Connect to mouse cursor
      if (mouse.active) {
        const md = Math.hypot(a.x - mouse.x, a.y - mouse.y);
        if (md < 170) {
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(mouse.x, mouse.y);
          ctx.strokeStyle = `rgba(59, 130, 246, ${(1 - md / 170) * 0.36})`;
          ctx.lineWidth = 1;
          ctx.stroke();
        }
      }
    }
    requestAnimationFrame(drawCanvas);
  }

  window.addEventListener('resize', () => { resizeCanvas(); createNodes(); });
  window.addEventListener('mousemove', (e) => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
    mouse.active = true;
  });
  resizeCanvas();
  createNodes();
  drawCanvas();

  /* =========================================================
     2. CUSTOM MAGNETIC CURSOR & RETICLE
     ========================================================= */
  const cursorDot = document.getElementById('cursor-dot');
  const cursorRing = document.getElementById('cursor-ring');
  let ringX = window.innerWidth / 2, ringY = window.innerHeight / 2;

  if (cursorDot && cursorRing && window.matchMedia('(pointer: fine)').matches) {
    window.addEventListener('mousemove', (e) => {
      cursorDot.style.left = `${e.clientX}px`;
      cursorDot.style.top = `${e.clientY}px`;
    });

    function followRing() {
      ringX += (mouse.x - ringX) * 0.16;
      ringY += (mouse.y - ringY) * 0.16;
      cursorRing.style.left = `${ringX}px`;
      cursorRing.style.top = `${ringY}px`;
      requestAnimationFrame(followRing);
    }
    followRing();

    document.querySelectorAll('.magnetic, a, button, .project-card').forEach((el) => {
      el.addEventListener('mouseenter', () => cursorRing.classList.add('active'));
      el.addEventListener('mouseleave', () => cursorRing.classList.remove('active'));
    });
  }

  /* =========================================================
     3. SCROLL PROGRESS, NAVBAR & MOBILE DRAWER
     ========================================================= */
  const navbar = document.getElementById('navbar');
  const scrollBar = document.getElementById('scroll-progress');
  const hamburger = document.getElementById('hamburger');
  const drawer = document.getElementById('mobile-drawer');

  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 30);
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    if (maxScroll > 0) {
      scrollBar.style.width = `${(window.scrollY / maxScroll) * 100}%`;
    }
  });

  hamburger.addEventListener('click', () => {
    const isOpen = drawer.classList.toggle('open');
    hamburger.setAttribute('aria-expanded', String(isOpen));
  });
  drawer.querySelectorAll('a').forEach((l) => l.addEventListener('click', () => {
    drawer.classList.remove('open');
    hamburger.setAttribute('aria-expanded', 'false');
  }));

  /* =========================================================
     4. TYPING ROLE CYCLER & HERO 3D HUD PARALLAX
     ========================================================= */
  const typingEl = document.getElementById('typing-role');
  const ROLES = [
    'Data Scientist & AI/ML Developer · Python, SQL, Power BI',
    'Full-Stack Python & AI/ML Developer · Django, PyTorch, RAG',
    'ML Risk Modeler · scikit-learn · ROC-AUC 0.68 (2.0x Lift)',
    'B.Sc. Mathematics (CGPA 8.0) · BI & ETL Architect'
  ];
  let roleIdx = 0;
  setInterval(() => {
    roleIdx = (roleIdx + 1) % ROLES.length;
    typingEl.style.opacity = '0.25';
    setTimeout(() => {
      typingEl.textContent = ROLES[roleIdx];
      typingEl.style.opacity = '1';
    }, 180);
  }, 3400);

  const heroTilt = document.getElementById('hero-tilt');
  if (heroTilt && window.matchMedia('(pointer: fine)').matches) {
    const chips = heroTilt.querySelectorAll('.fly-chip');
    heroTilt.addEventListener('mousemove', (e) => {
      const rect = heroTilt.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      heroTilt.style.transform = `perspective(1000px) rotateY(${x * 11}deg) rotateX(${-y * 11}deg)`;
      chips.forEach((chip) => {
        const d = Number(chip.dataset.depth || 24);
        chip.style.marginLeft = `${x * d}px`;
        chip.style.marginTop = `${y * d}px`;
      });
    });
    heroTilt.addEventListener('mouseleave', () => {
      heroTilt.style.transform = 'perspective(1000px) rotateY(0deg) rotateX(0deg)';
      chips.forEach((chip) => { chip.style.marginLeft = '0px'; chip.style.marginTop = '0px'; });
    });
  }

  /* =========================================================
     5. 3D TILT CARDS & DYNAMIC MOUSE SPOTLIGHT SHEEN
     ========================================================= */
  if (window.matchMedia('(pointer: fine)').matches) {
    document.querySelectorAll('.tilt-card').forEach((card) => {
      card.addEventListener('mousemove', (e) => {
        const r = card.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width;
        const py = (e.clientY - r.top) / r.height;
        card.style.setProperty('--mx', `${px * 100}%`);
        card.style.setProperty('--my', `${py * 100}%`);
        card.style.transform = `perspective(900px) rotateY(${(px - 0.5) * 6}deg) rotateX(${-(py - 0.5) * 6}deg) translateY(-4px)`;
      });
      card.addEventListener('mouseleave', () => {
        card.style.transform = '';
      });
    });
  }

  /* =========================================================
     6. 3D FLY-IN SCROLL OBSERVER & COUNT-UP METRICS
     ========================================================= */
  const flyEls = document.querySelectorAll('.fly-in');
  const countEls = document.querySelectorAll('.count-up');
  let counted = false;

  const flyObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        if (entry.target.classList.contains('stats-strip') && !counted) {
          counted = true;
          countEls.forEach((el) => {
            const target = Number(el.dataset.target || 0);
            const prefix = el.dataset.prefix || '';
            const start = performance.now();
            function tick(now) {
              const p = Math.min(1, (now - start) / 1150);
              const eased = 1 - Math.pow(1 - p, 3);
              el.textContent = prefix + Math.round(eased * target);
              if (p < 1) requestAnimationFrame(tick);
            }
            requestAnimationFrame(tick);
          });
        }
      }
    });
  }, { threshold: 0.12 });

  flyEls.forEach((el) => flyObserver.observe(el));

  /* =========================================================
     7. RESUME PROJECTS DATA, FILTERS & CASE STUDY MODAL
     ========================================================= */
  const PROJECTS = [
    {
      index: '01 · ML RISK MODEL',
      date: 'UCI Diabetes 130-US Hospitals Data',
      title: '30-Day Hospital Readmission Risk Model',
      desc: 'Cleaned 101,766 hospital encounters to 99,340 (removed death & hospice discharges, dropped 97%-missing column) and engineered medication-change & prior-visit features. Patient-level train/test split prevented leakage; Gradient Boosting reached ROC-AUC 0.68 vs 0.61 baseline. Flagging top 20% risk captures 40% of readmissions (2.0x lift). Wrote 8 SQL segmentation queries (CTEs, window functions) for Power BI.',
      metrics: ['99,340 Encounters', 'ROC-AUC 0.68', '2.0x Lift (Top 20%)', '8 SQL CTE Queries'],
      chartTitle: 'MODEL & READMISSION RISK SIGNALS',
      bars: [
        { label: 'Gradient Boost AUC', pct: 68, val: '0.68' },
        { label: 'One-Rule Baseline', pct: 61, val: '0.61' },
        { label: '3+ Prior Stays Risk', pct: 26.4, val: '26.4%' },
        { label: '0 Prior Stays Risk', pct: 8.6, val: '8.6%' }
      ],
      github: 'https://github.com/shivprasadshete'
    },
    {
      index: '02 · E-COMMERCE BI',
      date: 'Simulated Dataset · 189K Records',
      title: 'ShopEasy E-Commerce Analytics Dashboard',
      desc: 'Cleaned and modelled 189K records across customers, orders, products, suppliers, and reviews in Python & MySQL, answering core business questions in SQL. Built a 5-page Power BI dashboard covering revenue & profit (₹324M across 60K+ orders), RFM customer segmentation, supplier performance, and review ratings.',
      metrics: ['189K Records', '₹324M Revenue', '60K+ Orders', '5-Page Power BI'],
      chartTitle: 'SHOPEASY SCALE & BI COVERAGE',
      bars: [
        { label: 'Records Modelled', pct: 100, val: '189K' },
        { label: 'Orders Analysed', pct: 65, val: '60K+' },
        { label: 'Total Revenue', pct: 88, val: '₹324M' }
      ],
      github: 'https://github.com/shivprasadshete'
    },
    {
      index: '03 · RIDE-HAILING',
      date: 'Bengaluru · July 2024',
      title: 'Ola Ride Analytics (103K Bookings)',
      desc: 'Analysed 103,024 bookings worth ₹56.5M: 62.1% completed (₹35.1M realized revenue) and 37.9% not completed. Built an interactive Power BI dashboard comparing ride volume, revenue, and ratings across vehicle type, payment method, and time of day.',
      metrics: ['103,024 Bookings', '₹56.5M Gross Value', '62.1% Completed', '₹35.1M Realized'],
      chartTitle: 'BOOKING COMPLETION & REVENUE REALIZATION',
      bars: [
        { label: 'Completed Rides', pct: 62.1, val: '62.1%' },
        { label: 'Not Completed', pct: 37.9, val: '37.9%' },
        { label: 'Realized Revenue', pct: 62.1, val: '₹35.1M' }
      ],
      github: 'https://github.com/shivprasadshete'
    },
    {
      index: '04 · FINTECH ANALYTICS',
      date: '12 Banks · 50 Merchants',
      title: 'Payment Failure Analytics',
      desc: 'Analysed 52,000 transactions across 12 banks & 50 merchants: 7.0% failed, with failure rates peaking between 2 pm and 5 pm. Discovered UPI had the highest success rate (92.6%) and BNPL the lowest (87.1%); insufficient balance and bank timeouts caused 47% of failures.',
      metrics: ['52K Transactions', '7.0% Failure Rate', '92.6% UPI Success', '47% Balance/Timeout'],
      chartTitle: 'PAYMENT METHOD SUCCESS RATES & ROOT CAUSES',
      bars: [
        { label: 'UPI Success Rate', pct: 92.6, val: '92.6%' },
        { label: 'BNPL Success Rate', pct: 87.1, val: '87.1%' },
        { label: 'Balance + Timeouts', pct: 47, val: '47% Fail' }
      ],
      github: 'https://github.com/shivprasadshete'
    }
  ];

  const filterBtns = document.querySelectorAll('.filter-btn');
  const projectCards = document.querySelectorAll('.project-card');
  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      filterBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      const f = btn.dataset.filter;
      projectCards.forEach((c) => {
        c.classList.toggle('hidden-card', !(f === 'all' || (c.dataset.tags || '').includes(f)));
      });
    });
  });

  const modal = document.getElementById('project-modal');
  function openProjectModal(idx) {
    const p = PROJECTS[idx];
    if (!p) return;
    document.getElementById('modal-index').textContent = p.index;
    document.getElementById('modal-date').textContent = p.date;
    document.getElementById('modal-title').textContent = p.title;
    document.getElementById('modal-desc').textContent = p.desc;
    document.getElementById('modal-chart-title').textContent = p.chartTitle;
    document.getElementById('modal-github').href = p.github;
    document.getElementById('modal-metrics').innerHTML = p.metrics.map((m) => `<span>${m}</span>`).join('');
    document.getElementById('modal-chart-bars').innerHTML = p.bars.map((b) => `
      <div class="bar-row">
        <span>${b.label}</span>
        <div class="bar-track"><div class="bar-fill" style="width:${b.pct}%"></div></div>
        <strong>${b.val}</strong>
      </div>
    `).join('');
    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }
  function closeModal() {
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }
  projectCards.forEach((c) => c.addEventListener('click', () => openProjectModal(Number(c.dataset.project))));
  document.getElementById('modal-close').addEventListener('click', closeModal);
  document.getElementById('modal-done').addEventListener('click', closeModal);
  modal.addEventListener('click', (e) => { if (e.target === modal) closeModal(); });

  /* =========================================================
     8. INTERACTIVE ML & ETL PIPELINE PLAYGROUND
     ========================================================= */
  const stage = document.getElementById('pipeline-stage');
  const nodesWrap = document.getElementById('pipeline-nodes');
  const wiresSvg = document.getElementById('pipeline-wires');
  const pipeStatus = document.getElementById('pipe-status');

  const DEFAULT_NODES = [
    { id: 0, tag: 'INGEST', cls: 'tag-ingest', title: 'Raw Encounters / Txns', sub: '101K–189K Raw Rows', xPct: 4, yPct: 18 },
    { id: 1, tag: 'PYTHON', cls: 'tag-python', title: 'Pandas & Feature Eng', sub: 'Clean & Patient Split', xPct: 24, yPct: 52 },
    { id: 2, tag: 'SQL CTE', cls: 'tag-sql', title: 'MySQL / PostgreSQL', sub: 'Window Functions & Joins', xPct: 45, yPct: 18 },
    { id: 3, tag: 'ML MODEL', cls: 'tag-bi', title: 'Gradient Boosting', sub: 'ROC-AUC 0.68 · 2.0x Lift', xPct: 65, yPct: 52 },
    { id: 4, tag: 'POWER BI', cls: 'tag-insight', title: 'DAX & Executive KPIs', sub: '₹324M & Risk Dashboards', xPct: 81, yPct: 18 }
  ];

  let pipeNodes = [];
  let isRunning = false;

  function drawWires() {
    wiresSvg.innerHTML = '';
    const els = nodesWrap.querySelectorAll('.pipe-node');
    for (let i = 0; i < els.length - 1; i++) {
      const a = els[i], b = els[i + 1];
      const x1 = a.offsetLeft + a.offsetWidth;
      const y1 = a.offsetTop + a.offsetHeight / 2;
      const x2 = b.offsetLeft;
      const y2 = b.offsetTop + b.offsetHeight / 2;
      const dx = Math.abs(x2 - x1) * 0.5 + 30;
      const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      path.setAttribute('d', `M ${x1} ${y1} C ${x1 + dx} ${y1}, ${x2 - dx} ${y2}, ${x2} ${y2}`);
      path.setAttribute('class', isRunning ? 'wire-path wire-pulse' : 'wire-path');
      wiresSvg.appendChild(path);
    }
  }

  function makeDraggable(el, nodeObj) {
    let startX = 0, startY = 0, origX = 0, origY = 0, dragging = false;
    el.addEventListener('pointerdown', (e) => {
      dragging = true;
      el.setPointerCapture(e.pointerId);
      startX = e.clientX; startY = e.clientY;
      origX = nodeObj.x; origY = nodeObj.y;
    });
    el.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      const maxX = stage.clientWidth - el.offsetWidth - 8;
      const maxY = stage.clientHeight - el.offsetHeight - 70;
      nodeObj.x = Math.min(maxX, Math.max(8, origX + (e.clientX - startX)));
      nodeObj.y = Math.min(maxY, Math.max(8, origY + (e.clientY - startY)));
      el.style.left = `${nodeObj.x}px`;
      el.style.top = `${nodeObj.y}px`;
      drawWires();
    });
    el.addEventListener('pointerup', () => { dragging = false; });
  }

  function renderPipeline() {
    nodesWrap.innerHTML = '';
    pipeNodes.forEach((n) => {
      const el = document.createElement('div');
      el.className = 'pipe-node';
      el.style.left = `${n.x}px`;
      el.style.top = `${n.y}px`;
      el.innerHTML = `<span class="pipe-node-tag ${n.cls}">${n.tag}</span><h4>${n.title}</h4><p>${n.sub}</p>`;
      makeDraggable(el, n);
      nodesWrap.appendChild(el);
    });
    drawWires();
  }

  function initPipelinePositions() {
    const w = stage.clientWidth || 1000;
    const h = stage.clientHeight || 410;
    const isMobile = w < 720;
    pipeNodes = DEFAULT_NODES.map((n, idx) => isMobile
      ? { ...n, x: idx % 2 === 0 ? 12 : Math.max(12, w - 168), y: 16 + idx * 92 }
      : { ...n, x: Math.min(w - 200, Math.max(14, Math.round((n.xPct / 100) * w))), y: Math.min(h - 140, Math.max(18, Math.round((n.yPct / 100) * h))) }
    );
    renderPipeline();
  }

  document.getElementById('btn-run-pipe').addEventListener('click', () => {
    if (isRunning) return;
    isRunning = true;
    drawWires();
    const els = Array.from(nodesWrap.querySelectorAll('.pipe-node'));
    let step = 0;
    pipeStatus.textContent = 'RUNNING ML/ETL SIMULATION...';
    const timer = setInterval(() => {
      els.forEach((el) => el.classList.remove('active-run'));
      if (step < els.length) {
        els[step].classList.add('active-run');
        pipeStatus.textContent = `STAGE ${step + 1}/${els.length}: ${pipeNodes[step].tag}`;
        step++;
      } else {
        clearInterval(timer);
        isRunning = false;
        drawWires();
        pipeStatus.textContent = `COMPLETED · ${els.length} STAGES VERIFIED`;
      }
    }, 520);
  });

  document.getElementById('btn-add-node').addEventListener('click', () => {
    const idx = pipeNodes.length + 1;
    pipeNodes.push({
      id: idx, tag: 'VALIDATION', cls: 'tag-insight',
      title: `Cross-Val #${idx}`, sub: 'Zero Leakage Verified',
      x: Math.min(stage.clientWidth - 180, 30 + (idx * 36) % 420),
      y: Math.min(stage.clientHeight - 150, 40 + (idx * 44) % 210)
    });
    renderPipeline();
    pipeStatus.textContent = `READY · ${pipeNodes.length} STAGES CONNECTED`;
  });

  document.getElementById('btn-reset-pipe').addEventListener('click', () => {
    isRunning = false;
    initPipelinePositions();
    pipeStatus.textContent = `READY · ${pipeNodes.length} STAGES CONNECTED`;
  });

  initPipelinePositions();
  window.addEventListener('resize', () => { if (!isRunning) initPipelinePositions(); });

  /* =========================================================
     9. DEVELOPER COMMAND PALETTE (Ctrl+K)
     ========================================================= */
  const cmdModal = document.getElementById('cmd-modal');
  const cmdInput = document.getElementById('cmd-input');
  const cmdList = document.getElementById('cmd-list');
  const COMMANDS = [
    { label: 'Jump to Production Projects (4)', hint: '#projects', run: () => location.hash = '#projects' },
    { label: 'Run Interactive ML & ETL Pipeline', hint: '#pipeline', run: () => { location.hash = '#pipeline'; document.getElementById('btn-run-pipe').click(); } },
    { label: 'Inspect Technical Skills Matrix', hint: '#skills', run: () => location.hash = '#skills' },
    { label: 'View Education & Certifications', hint: '#about', run: () => location.hash = '#about' },
    { label: 'Download Resume PDF (Shivprasad_Shete_Resume.pdf)', hint: 'PDF', run: () => { const a = document.createElement('a'); a.href = 'assets/Shivprasad_Shete_Resume.pdf'; a.download = 'Shivprasad_Shete_Resume.pdf'; a.click(); } },
    { label: 'Copy Email (shivprsadshete01@gmail.com)', hint: 'CLIPBOARD', run: () => navigator.clipboard?.writeText('shivprsadshete01@gmail.com') },
    { label: 'Open GitHub Profile', hint: 'EXTERNAL', run: () => window.open('https://github.com/shivprasadshete', '_blank', 'noopener') }
  ];

  function renderCommands(q = '') {
    const filtered = COMMANDS.filter((c) => c.label.toLowerCase().includes(q.toLowerCase()));
    cmdList.innerHTML = filtered.map((c, i) => `
      <button type="button" class="cmd-item" data-idx="${i}">
        <span>${c.label}</span>
        <small>${c.hint}</small>
      </button>
    `).join('');
    cmdList.querySelectorAll('.cmd-item').forEach((btn, i) => {
      btn.addEventListener('click', () => {
        filtered[i].run();
        closeCmd();
      });
    });
  }
  function openCmd() {
    cmdModal.classList.add('open');
    cmdModal.setAttribute('aria-hidden', 'false');
    cmdInput.value = '';
    renderCommands();
    setTimeout(() => cmdInput.focus(), 50);
  }
  function closeCmd() {
    cmdModal.classList.remove('open');
    cmdModal.setAttribute('aria-hidden', 'true');
  }

  document.getElementById('btn-cmd-palette').addEventListener('click', openCmd);
  document.getElementById('btn-hero-terminal').addEventListener('click', openCmd);
  document.getElementById('cmd-close').addEventListener('click', closeCmd);
  cmdModal.addEventListener('click', (e) => { if (e.target === cmdModal) closeCmd(); });
  cmdInput.addEventListener('input', (e) => renderCommands(e.target.value));
  window.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); openCmd(); }
    if (e.key === 'Escape') { closeModal(); closeCmd(); }
  });

  /* =========================================================
     10. CLICK-TO-COPY & WORKING CONTACT FORM
     ========================================================= */
  document.querySelectorAll('.copy-btn').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const val = btn.dataset.copy;
      try {
        await navigator.clipboard.writeText(val);
        const old = btn.textContent;
        btn.textContent = 'Copied!';
        setTimeout(() => { btn.textContent = old; }, 1600);
      } catch { btn.textContent = val; }
    });
  });

  const form = document.getElementById('contact-form');
  const feedback = document.getElementById('form-feedback');
  const submitBtn = document.getElementById('btn-submit');
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const name = document.getElementById('fn').value.trim();
    const email = document.getElementById('fe').value.trim();
    const subject = document.getElementById('fs').value.trim();
    const message = document.getElementById('fm').value.trim();
    if (!name || !email || !subject || !message) {
      feedback.className = 'form-feedback err';
      feedback.textContent = 'Please fill in all fields before sending.';
      return;
    }
    submitBtn.disabled = true;
    submitBtn.querySelector('span').textContent = 'SENDING...';
    feedback.textContent = '';
    try {
      const res = await fetch('https://formsubmit.co/ajax/shivprsadshete01@gmail.com', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ name, email, subject, message })
      });
      if (!res.ok) throw new Error('Network error');
      feedback.className = 'form-feedback ok';
      feedback.textContent = '✅ Message sent! Shivprasad will reply soon.';
      form.reset();
    } catch {
      window.location.href = `mailto:shivprsadshete01@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(`From: ${name} (${email})\n\n${message}`)}`;
      feedback.className = 'form-feedback ok';
      feedback.textContent = '✉️ Opening your email client to deliver directly to shivprsadshete01@gmail.com.';
    } finally {
      submitBtn.disabled = false;
      submitBtn.querySelector('span').textContent = 'SEND MESSAGE →';
    }
  });
})();
