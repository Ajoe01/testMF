// ================= QUIZ · intento único, letras A/B/C/D, calificación =================
(function () {
  const LOCK_KEY = 'quiz_fluids_locked';
  const RESP_KEY = 'quiz_fluids_answers';
  const SCORE_KEY = 'quiz_fluids_score';

  // Utilidades DOM
  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

  // 1) Opcional: toggle para bloques .show-solution si existieran
  function wireSolutionToggles() {
    $$('.show-solution').forEach(btn => {
      btn.addEventListener('click', () => {
        const target = document.querySelector(btn.dataset.target);
        if (!target) return;
        const visible = target.style.display === 'block';
        target.style.display = visible ? 'none' : 'block';
        btn.textContent = visible ? 'Ver solución' : 'Ocultar solución';
      });
    });
  }

  // 2) Añade letras A) B) C) D) según el orden visual de cada opción
  function injectLetters() {
    const letters = ['A', 'B', 'C', 'D'];
    $$('.options').forEach(box => {
      $$('.option', box).forEach((opt, i) => {
        const chip = $('.opt-letter', opt);
        if (chip && !chip.textContent.trim()) chip.textContent = (letters[i] || '') + ')';
      });
    });
  }

  // 3) Deshabilita radios y el botón de envío
  function disableAll() {
    $$('input[type="radio"]').forEach(r => (r.disabled = true));
    const btn = $('#submit-once');
    if (btn) {
      btn.disabled = true;
      btn.style.opacity = 0.7;
      btn.textContent = 'Enviado';
    }
  }

  // 4) Pinta resultados desde localStorage
  function paintResult() {
    const answers = JSON.parse(localStorage.getItem(RESP_KEY) || '{}');

    let correct = 0;
    const questions = $$('.question');

    questions.forEach(q => {
      const right = q.dataset.answer;           // 'a'|'b'|'c'|'d'
      const explain = q.dataset.explain || '';
      const id = q.dataset.qid;
      const chosen = answers[id] || null;

      const fb = $('.feedback', q);
      q.classList.remove('ok', 'bad', 'no-answer');
      if (fb) fb.innerHTML = '';

      if (chosen) {
        const inp = q.querySelector(`input[type="radio"][value="${chosen}"]`);
        if (inp) inp.checked = true;

        if (chosen === right) {
          correct++;
          q.classList.add('ok');
          if (fb) fb.innerHTML = `<p class="fb-ok">¡Correcto!</p><p>${explain}</p>`;
        } else {
          q.classList.add('bad');
          if (fb) fb.innerHTML = `<p class="fb-bad">Incorrecto. Correcta: <b>${right.toUpperCase()}</b></p><p>${explain}</p>`;
        }
      } else {
        q.classList.add('no-answer');
        if (fb) fb.innerHTML = `<p class="fb-miss">Sin respuesta. Correcta: <b>${right.toUpperCase()}</b></p><p>${explain}</p>`;
      }
    });

    const total = questions.length;
    const pct = Math.round((correct / total) * 100);
    localStorage.setItem(SCORE_KEY, JSON.stringify({ correct, total, pct }));

    // Soporta contenedor con id "resultado" (recomendado) o "result" (legacy)
    const resultBox = $('#resultado') || $('#result');
    const scoreText = $('#score-text');
    const scoreFill = $('#score-fill');

    if (scoreText) scoreText.textContent = `Tu puntaje: ${correct} / ${total} (${pct}%)`;
    if (scoreFill) scoreFill.style.width = pct + '%';
    if (resultBox) resultBox.style.display = 'block';
  }

  // 5) Toma respuestas del usuario, guarda y bloquea
  function gradeAndLock() {
    const answers = {};
    $$('.question').forEach(q => {
      const id = q.dataset.qid;
      const sel = q.querySelector('input[type="radio"]:checked');
      answers[id] = sel ? sel.value : null;
    });
    localStorage.setItem(RESP_KEY, JSON.stringify(answers));
    localStorage.setItem(LOCK_KEY, '1');

    paintResult();
    disableAll();

    const anchor = $('#resultado') || $('#result');
    if (anchor) anchor.scrollIntoView({ behavior: 'smooth' });
  }

  // 6) Init
  document.addEventListener('DOMContentLoaded', () => {
    wireSolutionToggles();
    injectLetters();

    const form = $('#quiz-form');
    if (!form) return;

    // Si ya se envió antes, muestra resultados y bloquea
    if (localStorage.getItem(LOCK_KEY) === '1') {
      paintResult();
      disableAll();
      return;
    }

    // Un único submit
    form.addEventListener('submit', e => {
      e.preventDefault();
      // Tu alerta original:
      alert('Calculando, por favor espera un momento...');
      gradeAndLock();
    });
  });
})();
