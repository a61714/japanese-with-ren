/* 日本語クイズ — shared behaviour: nav, search, filters, quiz, progress, speech. */
(function () {
    'use strict';

    var SITE_NEWSLETTER = ''; // filled when the email provider is connected

    /* ---------------- mobile nav ---------------- */
    var toggle = document.querySelector('.nav-toggle');
    var nav = document.getElementById('nav');
    if (toggle && nav) {
        toggle.addEventListener('click', function () {
            var open = nav.classList.toggle('open');
            toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
            toggle.textContent = open ? '✕' : '☰';
        });
    }

    /* ---------------- speech ---------------- */
    function speak(text) {
        if (!('speechSynthesis' in window)) return;
        window.speechSynthesis.cancel();
        var u = new SpeechSynthesisUtterance(text);
        u.lang = 'ja-JP';
        u.rate = 0.85;
        var voice = null;
        var voices = window.speechSynthesis.getVoices() || [];
        for (var i = 0; i < voices.length; i++) {
            if (/ja[-_]JP/i.test(voices[i].lang)) { voice = voices[i]; break; }
        }
        if (voice) u.voice = voice;
        window.speechSynthesis.speak(u);
    }

    document.addEventListener('click', function (e) {
        var el = e.target.closest('[data-speak]');
        if (!el) return;
        e.preventDefault();
        speak(el.getAttribute('data-speak'));
    });

    /* ---------------- progress ---------------- */
    function getDone() {
        try { return JSON.parse(localStorage.getItem('renDone') || '[]'); } catch (err) { return []; }
    }
    function markDone(page) {
        var list = getDone();
        if (list.indexOf(page) === -1) {
            list.push(page);
            try { localStorage.setItem('renDone', JSON.stringify(list)); } catch (err) { }
        }
    }
    function paintDone() {
        var done = getDone();
        var cards = document.querySelectorAll('.lesson-card');
        for (var i = 0; i < cards.length; i++) {
            var href = cards[i].getAttribute('href');
            if (done.indexOf(href) > -1) cards[i].classList.add('is-done');
        }
    }
    paintDone();

    /* ---------------- lesson search + category chips ---------------- */
    var search = document.getElementById('lessonSearch');
    var chips = document.querySelectorAll('#catChips .chip');
    var activeCat = 'all';

    function filterLessons() {
        var q = search ? search.value.trim().toLowerCase() : '';
        var cards = document.querySelectorAll('#lessonList .lesson-card');
        var shown = 0;
        for (var i = 0; i < cards.length; i++) {
            var card = cards[i];
            var text = (card.getAttribute('data-title') || card.textContent).toLowerCase();
            var cat = card.getAttribute('data-cat');
            var ok = (activeCat === 'all' || cat === activeCat) && (!q || text.indexOf(q) > -1);
            card.style.display = ok ? '' : 'none';
            if (ok) shown++;
        }
        // hide a category heading whose cards are all hidden
        var sections = document.querySelectorAll('#lessonList section');
        for (var s = 0; s < sections.length; s++) {
            var visible = sections[s].querySelectorAll('.lesson-card:not([style*="none"])').length;
            sections[s].style.display = visible ? '' : 'none';
        }
        var empty = document.getElementById('emptyState');
        if (empty) empty.hidden = shown > 0;
    }
    if (search) search.addEventListener('input', filterLessons);
    for (var c = 0; c < chips.length; c++) {
        chips[c].addEventListener('click', function () {
            for (var k = 0; k < chips.length; k++) chips[k].classList.remove('active');
            this.classList.add('active');
            activeCat = this.getAttribute('data-cat');
            filterLessons();
        });
    }

    /* ---------------- idioms search + tags ---------------- */
    var isearch = document.getElementById('idiomSearch');
    var ichips = document.querySelectorAll('#idiomChips .chip');
    var itag = 'all';
    function filterIdioms() {
        var q = isearch ? isearch.value.trim().toLowerCase() : '';
        var cards = document.querySelectorAll('#idiomList .idiom-card');
        var shown = 0;
        for (var i = 0; i < cards.length; i++) {
            var text = (cards[i].getAttribute('data-text') || '').toLowerCase();
            var tag = cards[i].getAttribute('data-tag');
            var ok = (itag === 'all' || tag === itag) && (!q || text.indexOf(q) > -1);
            cards[i].style.display = ok ? '' : 'none';
            if (ok) shown++;
        }
        var empty = document.getElementById('idiomEmpty');
        if (empty) empty.hidden = shown > 0;
    }
    if (isearch) isearch.addEventListener('input', filterIdioms);
    for (var ic = 0; ic < ichips.length; ic++) {
        ichips[ic].addEventListener('click', function () {
            for (var k = 0; k < ichips.length; k++) ichips[k].classList.remove('active');
            this.classList.add('active');
            itag = this.getAttribute('data-tag');
            filterIdioms();
        });
    }

    /* ---------------- quiz ---------------- */
    var quiz = document.getElementById('quiz');
    if (quiz) {
        var questions = quiz.querySelectorAll('.quiz-q');
        var total = questions.length;
        var answered = 0;
        var correct = 0;
        var progress = document.getElementById('quizProgress');
        var result = document.getElementById('quizResult');
        var scoreEl = document.getElementById('quizScore');
        var verdict = document.getElementById('quizVerdict');

        function arNum(n) {
            return String(n);
        }
        if (progress) progress.textContent = arNum(0) + ' / ' + arNum(total);

        for (var q = 0; q < questions.length; q++) {
            (function (block) {
                var buttons = block.querySelectorAll('.quiz-option');
                var explain = block.querySelector('.quiz-explain');
                for (var b = 0; b < buttons.length; b++) {
                    buttons[b].addEventListener('click', function () {
                        if (block.getAttribute('data-answered')) return;
                        block.setAttribute('data-answered', '1');
                        var right = this.getAttribute('data-correct') === '1';
                        this.classList.add(right ? 'correct' : 'wrong');
                        if (!right) {
                            for (var j = 0; j < buttons.length; j++) {
                                if (buttons[j].getAttribute('data-correct') === '1') buttons[j].classList.add('correct');
                            }
                        } else { correct++; }
                        for (var m = 0; m < buttons.length; m++) buttons[m].disabled = true;
                        if (explain) explain.classList.add('show');
                        answered++;
                        if (progress) progress.textContent = arNum(answered) + ' / ' + arNum(total);
                        if (answered === total) {
                            if (scoreEl) scoreEl.textContent = arNum(correct) + ' / ' + arNum(total);
                            if (verdict) {
                                verdict.textContent = correct === total
                                    ? 'ممتاز، أتقنت الدرس كاملًا 👏'
                                    : correct >= Math.ceil(total * 0.6)
                                        ? 'جيد. راجع الأسئلة التي أخطأت فيها ثم أعد المحاولة.'
                                        : 'لا بأس، أعد قراءة الدرس ثم جرّب مرة أخرى.';
                            }
                            if (result) result.classList.add('show');
                            if (correct >= Math.ceil(total * 0.6)) markDone(location.pathname.split('/').pop());
                        }
                    });
                }
            })(questions[q]);
        }

        var markBtn = document.getElementById('markDone');
        if (markBtn) {
            markBtn.addEventListener('click', function () {
                markDone(location.pathname.split('/').pop());
                markBtn.textContent = 'تم تعليم الدرس كمكتمل ✓';
                markBtn.disabled = true;
            });
        }
    }

    /* ---------------- newsletter signup ---------------- */
    var form = document.getElementById('signupForm');
    if (form) {
        form.addEventListener('submit', function (e) {
            e.preventDefault();
            var email = (document.getElementById('email') || {}).value || '';
            var note = document.getElementById('signupNote');
            var btn = document.getElementById('signupBtn');
            if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
                if (note) { note.textContent = 'اكتب بريدًا صحيحًا من فضلك.'; note.style.color = '#B91C1C'; }
                return;
            }
            if (btn) { btn.disabled = true; btn.textContent = '...'; }

            function reveal() {
                var box = document.getElementById('downloads');
                if (box) {
                    box.hidden = false;
                    box.scrollIntoView({ behavior: 'smooth', block: 'center' });
                }
                if (note) {
                    note.textContent = 'تم. لو لم يصلك البريد، الروابط أمامك الآن.';
                    note.style.color = '#15803D';
                }
                if (btn) { btn.textContent = 'تم ✓'; }
            }

            if (!SITE_NEWSLETTER) {
                reveal();
                return;
            }
            fetch(SITE_NEWSLETTER, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email: email })
            }).then(reveal).catch(reveal);
        });
    }
})();
