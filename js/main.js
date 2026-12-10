(() => {
  const $ = s => document.querySelector(s);
  const body = document.body, sad = $('#sad'), happy = $('#happy'), gate = $('#gate'), muteBtn = $('#mute');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const LINES = [
    'تو اولین کسی هستی که می‌خوام وقتی خوشحالم بهش بگم.',
    'ماشین رو می‌شه درست کرد، ولی لبخند تو رو نه.',
    'دلخوری تو برای من از هر خراشی سنگین‌تره.',
    'ممنونم که با همه‌ی اشتباهام دوستم داری.',
    'هر چی دارم از مهربونی و زحمت‌های توئه.',
    'دنیا بدون تو رنگ نداره، مثل همین رنگین‌کمان.',
  ];

  // 1) ورود
  $('#start').addEventListener('click', () => {
    Sound.start(); RainFX.start();
    gate.classList.add('open');
    sad.classList.add('in');
    muteBtn.hidden = false;
    Gallery.build($('#track'));   // عکس‌ها از همین حالا بارگذاری می‌شوند
  });

  muteBtn.addEventListener('click', () => { muteBtn.textContent = Sound.toggleMute() ? '🔇' : '🔊'; });

  // 2) ظاهر شدن آرام نوشته‌ها هنگام اسکرول
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('show'); io.unobserve(e.target); } }), { threshold: 0.6 });
  document.querySelectorAll('.note,.ask').forEach(el => io.observe(el));

  // 3) دکمه‌ی بخشیدن
  let done = false, lineTimer;
  $('#forgive').addEventListener('click', () => {
    if (done) return; done = true;
    body.classList.add('day');
    Sound.toHappy(); RainFX.stop(4000);
    sad.classList.add('leaving');
    setTimeout(() => {
      sad.hidden = true; happy.hidden = false; window.scrollTo(0, 0);
      requestAnimationFrame(() => requestAnimationFrame(() => happy.classList.add('in')));
      cycleLines(); autoHearts();
    }, 1800);
  });

  function cycleLines() {
    const el = $('#line'); let i = 0;
    const show = () => { el.classList.add('out'); setTimeout(() => { el.textContent = LINES[i++ % LINES.length]; el.classList.remove('out'); }, 900); };
    el.textContent = LINES[i++ % LINES.length];
    lineTimer = setInterval(show, 6000);
  }

  // 4) قلب‌ها
  function heart(x, y) {
    const s = document.createElement('span');
    s.className = 'heart'; s.textContent = ['💗', '💛', '💖', '🧡', '💕'][Math.floor(Math.random() * 5)];
    s.style.left = x + 'px'; s.style.top = y + 'px'; s.style.setProperty('--dx', (Math.random() * 120 - 60) + 'px');
    document.body.appendChild(s); s.addEventListener('animationend', () => s.remove());
  }
  function burst() { for (let i = 0; i < 14; i++) setTimeout(() => heart(Math.random() * innerWidth, innerHeight - 140), i * 90); }
  $('#hearts').addEventListener('click', burst);
  happy.addEventListener('pointerdown', e => { if (!e.target.closest('button')) heart(e.clientX, e.clientY); });
  function autoHearts() { if (!reduce) setInterval(() => { if (!document.hidden) heart(Math.random() * innerWidth, innerHeight - 120); }, 1800); }

  $('#replay').addEventListener('click', () => location.reload());
})();
