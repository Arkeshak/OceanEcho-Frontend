// OceanEcho — Frontend Only (mock data)
// All interactions wrapped to run after DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  const $ = (s, d = document) => d.querySelector(s);
  const $$ = (s, d = document) => Array.from(d.querySelectorAll(s));

  // ----- State -----
  const state = {
    points: 0,
    plasticsRemoved: 0,
    adopted: 'turtle',
    adoptPoints: { turtle: 0, dolphin: 0, whale: 0 },
    badges: [
      { id: 'starter', name: 'Ocean Starter', need: 40, emoji: '🌊', unlocked: false },
      { id: 'turtle', name: 'Turtle Saver', need: 90, emoji: '🐢', unlocked: false },
      { id: 'reef', name: 'Reef Hero', need: 160, emoji: '🪸', unlocked: false }
    ],
    missions: [
      { id: 1, title: 'Avoid a plastic bag', pts: 12, done: false, emoji: '🛍️' },
      { id: 2, title: 'Use your own water bottle', pts: 10, done: false, emoji: '💧' },
      { id: 3, title: 'Pick up 5 pieces of trash', pts: 18, done: false, emoji: '🚯' },
      { id: 4, title: 'Reuse a container', pts: 12, done: false, emoji: '🍱' },
      { id: 5, title: 'Share an ocean fact', pts: 8, done: false, emoji: '📣' }
    ]
  };

  // ----- Splash & Onboarding -----
  const splash = $('#splash');
  const onboarding = $('#onboarding');
  const slides = $$('.slide');

  const startBtn = $('#startBtn');
  const skipBtn = $('#skipBtn');
  const prevBtn = $('#prevSlide');
  const nextBtn = $('#nextSlide');

  let slideIdx = 0;

  function showSlide(i) {
    // clamp within bounds
    slideIdx = Math.max(0, Math.min(i, slides.length - 1));
    slides.forEach((el, idx) => el.classList.toggle('active', idx === slideIdx));
    if (prevBtn) prevBtn.disabled = (slideIdx === 0);
    if (nextBtn) nextBtn.textContent = (slideIdx === slides.length - 1) ? 'Finish' : 'Next';
  }

  if (startBtn) {
    startBtn.addEventListener('click', (e) => {
      e.preventDefault();
      splash.classList.add('hidden');
      onboarding.classList.remove('hidden');
      showSlide(0);
    });
  }

  if (skipBtn) {
    skipBtn.addEventListener('click', (e) => {
      e.preventDefault();
      splash.classList.add('hidden');
      onboarding.classList.add('hidden');
    });
  }

  if (prevBtn) {
    prevBtn.addEventListener('click', (e) => {
      e.preventDefault();
      if (slideIdx > 0) showSlide(slideIdx - 1);
    });
  }

  if (nextBtn) {
    nextBtn.addEventListener('click', (e) => {
      e.preventDefault();
      if (slideIdx === slides.length - 1) {
        onboarding.classList.add('hidden');
      } else {
        showSlide(slideIdx + 1);
      }
    });
  }

  // Optional: keyboard nav for onboarding (← / →)
  document.addEventListener('keydown', (e) => {
    if (onboarding && !onboarding.classList.contains('hidden')) {
      if (e.key === 'ArrowLeft') { e.preventDefault(); if (slideIdx > 0) showSlide(slideIdx - 1); }
      if (e.key === 'ArrowRight') { e.preventDefault(); if (slideIdx < slides.length - 1) showSlide(slideIdx + 1); }
      if (e.key === 'Enter' && slideIdx === slides.length - 1) {
        e.preventDefault(); onboarding.classList.add('hidden');
      }
    }
  });

  // ----- Tabs & quick nav -----
  $$('.tab').forEach(btn => btn.addEventListener('click', () => activateTab(btn.dataset.tab)));
  $$('[data-nav]').forEach(btn => btn.addEventListener('click', () => activateTab(btn.dataset.nav)));
  function activateTab(id) {
    $$('.tab').forEach(b => b.classList.toggle('active', b.dataset.tab === id));
    $$('.panel').forEach(p => p.classList.toggle('active', p.id === id));
  }

  // ----- Theme toggle -----
  const toggleDark = $('#toggleDark');
  if (toggleDark) toggleDark.addEventListener('click', () => document.body.classList.toggle('light'));

  // ----- Missions -----
  function renderMissions() {
    const box = $('#missionList');
    box.innerHTML = '';
    state.missions.forEach(m => {
      const card = document.createElement('div');
      card.className = 'card';
      card.innerHTML = `
        <div class="meta"><span>${m.emoji}</span><span>${m.done ? 'Completed' : 'Mission'}</span></div>
        <h4>${m.title}</h4>
        <p class="muted">Complete to improve your ocean</p>
        <div class="meta"><strong>+${m.pts} pts</strong></div>
        <div style="display:flex; gap:8px; margin-top:8px;">
          ${m.done ? `<span class="muted">✔ Done</span>` : `<button class="btn primary" data-complete="${m.id}">Mark as Done</button>`}
          ${m.done ? '' : `<button class="btn ghost" data-skip="${m.id}">Skip</button>`}
        </div>
      `;
      box.appendChild(card);
    });
    $$('[data-complete]').forEach(btn => btn.addEventListener('click', () => completeMission(+btn.dataset.complete)));
    $$('[data-skip]').forEach(btn => btn.addEventListener('click', () => toast('No worries — pick another mission.')));
  }

  function completeMission(id) {
    const m = state.missions.find(x => x.id === id);
    if (!m || m.done) return;
    m.done = true;
    state.points += m.pts;
    state.plasticsRemoved += 1;
    state.adoptPoints[state.adopted] += m.pts;
    checkBadges();
    renderAll();
    toast(`+${m.pts} pts • +1 plastic removed. Ocean is healthier!`);
  }

  // ----- Ocean Scene -----
  function updateOcean() {
    const scene = $('#oceanScene');
    const pr = state.plasticsRemoved;
    scene.classList.remove('ocean--dirty', 'ocean--mid', 'ocean--clean');

    const trash = $$('.trash', scene);
    const fish = $$('.fish', scene);
    const turtle = $('.turtle', scene);
    const coral = $('.coral', scene);

    let title = 'The ocean needs your help', msg = 'Log a mission to start cleaning your ocean.';

    if (pr < 3) {
      scene.classList.add('ocean--dirty');
      trash.forEach(e => e.style.opacity = .95);
      fish.forEach(e => { e.style.opacity = 0; e.style.animationPlayState = 'paused'; });
      turtle.style.opacity = 0; turtle.style.animationPlayState = 'paused';
      coral.style.opacity = 0;
    } else if (pr < 8) {
      scene.classList.add('ocean--mid');
      trash.forEach((e, i) => e.style.opacity = i === 0 ? .25 : .15);
      fish.forEach(e => { e.style.opacity = .8; e.style.animationPlayState = 'running'; });
      turtle.style.opacity = .5; turtle.style.animationPlayState = 'running';
      coral.style.opacity = .7;
      title = 'Great work! The ocean is getting cleaner';
      msg = 'Keep going — fish are returning.';
    } else {
      scene.classList.add('ocean--clean');
      trash.forEach(e => e.style.opacity = 0);
      fish.forEach(e => { e.style.opacity = 1; e.style.animationPlayState = 'running'; });
      turtle.style.opacity = 1; turtle.style.animationPlayState = 'running';
      coral.style.opacity = 1;
      title = 'Amazing! The ocean is thriving';
      msg = 'You are a true Ocean Hero!';
    }
    $('#oceanTitle').textContent = title;
    $('#oceanMsg').textContent = msg;
    $('#plasticsRemoved').textContent = state.plasticsRemoved;
    $('#points').textContent = state.points;
  }

  // ----- Impact -----
  function renderImpact() {
    $('#impactPlastics').textContent = state.plasticsRemoved;
    const turtles = Math.floor(state.plasticsRemoved / 5);
    $('#impactSeaLife').textContent = `${turtles} ${turtles === 1 ? 'turtle' : 'turtles'}`;

    const next = nextBadgeNeed();
    const have = state.points;
    const pct = Math.min(100, Math.floor((have / next.need) * 100));
    $('#badgeProgress').style.width = pct + '%';
    $('#badgeHint').textContent = have >= next.need
      ? `You unlocked: ${next.name}`
      : `Earn ${next.need} pts for the next badge.`;

    const row = $('#badgeList');
    row.innerHTML = '';
    state.badges.forEach(b => {
      const el = document.createElement('div');
      el.className = 'badge ' + (b.unlocked ? '' : 'locked');
      el.innerHTML = `${b.emoji} <strong>${b.name}</strong> ${b.unlocked ? '• Unlocked' : `• Need ${b.need} pts`}`;
      row.appendChild(el);
    });
  }
  function nextBadgeNeed() { return state.badges.find(b => !b.unlocked) || state.badges[state.badges.length - 1]; }
  function checkBadges() { state.badges.forEach(b => { if (!b.unlocked && state.points >= b.need) b.unlocked = true; }); }

  // ----- Adopt -----
  function renderAdopt() {
    $('#turtlePts').textContent = state.adoptPoints.turtle;
    $('#dolphinPts').textContent = state.adoptPoints.dolphin;
    $('#whalePts').textContent = state.adoptPoints.whale;
    $('#adoptedName').textContent = state.adopted === 'turtle'
      ? 'Sea Turtle'
      : state.adopted[0].toUpperCase() + state.adopted.slice(1);
    $$('[data-adopt]').forEach(btn => {
      btn.onclick = () => {
        state.adopted = btn.dataset.adopt;
        renderAdopt();
        toast(`Adopted ${state.adopted}! Earn points to help them thrive.`);
      };
    });
  }

  // ----- Quiz -----
  const quizAnswer = 'Octopus';
  $$('.option').forEach(btn => {
    btn.addEventListener('click', () => {
      const pick = btn.dataset.ans;
      const msg = $('#quizMsg');
      if (pick === quizAnswer) {
        msg.textContent = 'Correct! Octopuses have three hearts. +5 pts';
        state.points += 5;
        checkBadges();
        renderAll();
        toast('+5 pts from quiz!');
      } else {
        msg.textContent = 'Not quite — try again!';
      }
    });
  });

  // ----- Render cycle -----
  function renderAll() { updateOcean(); renderMissions(); renderImpact(); renderAdopt(); }
  renderAll();

  // ----- Toast -----
  function toast(text) {
    const t = $('#toast');
    t.textContent = text;
    t.classList.remove('hidden');
    setTimeout(() => t.classList.add('hidden'), 1600);
  }
});
