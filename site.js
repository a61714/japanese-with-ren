/* 蓮の日本語 — shared behaviour: nav, search, filters, quiz, progress, speech. */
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

    /* ---------------- pronunciation audio ---------------- */
    // One recorded clip per sound, in audio/kana/ (named by romaji) and
    // audio/words/. Hiragana and katakana point at the same clip, because the
    // sound is the same. Device speech is only the fallback, for a browser
    // that cannot play the clip.
    var clips = {};
    var playing = null;

    function clipFor(src) {
        if (!clips[src]) {
            var a = new Audio();
            a.preload = 'auto';
            a.src = src;
            clips[src] = a;
        }
        return clips[src];
    }

    function playClip(src, el) {
        var a = clipFor(src);
        if (playing && playing !== a) { playing.pause(); playing.currentTime = 0; }
        try { a.currentTime = 0; } catch (err) { /* not loaded yet */ }
        playing = a;
        if (el) {
            el.classList.add('playing');
            a.onended = function () { el.classList.remove('playing'); if (playing === a) playing = null; };
        }
        a.onerror = function () {
            delete clips[src];
            if (el) el.classList.remove('playing');
            if (el) speak(el.getAttribute('data-speak'));
        };
        var p = a.play();
        if (p && p.catch) {
            p.catch(function () {
                if (el) el.classList.remove('playing');
                if (el) speak(el.getAttribute('data-speak'));
            });
        }
    }

    /* ---------------- speech (fallback only) ---------------- */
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

    // warm the clip as the finger goes down, so the first tap is not silent
    document.addEventListener('pointerdown', function (e) {
        var el = e.target.closest('[data-audio]');
        if (el) clipFor(el.getAttribute('data-audio'));
    }, { passive: true });

    document.addEventListener('click', function (e) {
        var el = e.target.closest('[data-speak]');
        if (!el) return;
        e.preventDefault();
        var src = el.getAttribute('data-audio');
        if (src) { playClip(src, el); } else { speak(el.getAttribute('data-speak')); }
    });


    /* ---------------- social links (one list, every page) ---------------- */
    var SOCIALS = [
        { key: 'youtube', label: 'يوتيوب', url: 'https://youtube.com/@ren_nihongo', handle: '@ren_nihongo' },
        { key: 'instagram', label: 'إنستجرام', url: 'https://www.instagram.com/nihongowith_ren', handle: '@nihongowith_ren' },
        { key: 'facebook', label: 'فيسبوك', url: 'https://www.facebook.com/share/1HHhsEmRT9/', handle: 'Ren Sensei' }
    ];
    var ICONS = {
        youtube: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M22 12s0-3.2-.4-4.7a2.5 2.5 0 0 0-1.7-1.8C18.3 5 12 5 12 5s-6.3 0-7.9.5A2.5 2.5 0 0 0 2.4 7.3C2 8.8 2 12 2 12s0 3.2.4 4.7c.2.9.9 1.6 1.7 1.8C5.7 19 12 19 12 19s6.3 0 7.9-.5a2.5 2.5 0 0 0 1.7-1.8C22 15.2 22 12 22 12zM10 15.5v-7l6 3.5-6 3.5z"/></svg>',
        facebook: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M22 12a10 10 0 1 0-11.6 9.9v-7H7.9V12h2.5V9.8c0-2.5 1.5-3.9 3.8-3.9 1.1 0 2.2.2 2.2.2v2.4h-1.2c-1.2 0-1.6.8-1.6 1.6V12h2.7l-.4 2.9h-2.3v7A10 10 0 0 0 22 12z"/></svg>',
        instagram: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none"/></svg>',
        tiktok: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M16.5 3c.4 2.2 1.7 3.6 3.9 3.8v2.7c-1.5.1-2.9-.4-4-1.2v5.9c0 3.5-2.4 5.8-5.6 5.8A5.4 5.4 0 0 1 5.4 14c0-3 2.4-5.3 5.5-5.2v2.8c-1.5-.2-2.8.8-2.8 2.3 0 1.4 1.1 2.4 2.5 2.4 1.5 0 2.5-1 2.5-2.6V3h3.4z"/></svg>',
        telegram: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M21.9 4.3 19 19.1c-.2 1-.8 1.2-1.6.8l-4.4-3.3-2.1 2c-.2.2-.4.4-.9.4l.3-4.4 8-7.2c.3-.3 0-.5-.5-.2L6.9 12.4 2.6 11c-.9-.3-.9-.9.2-1.3l17.7-6.8c.8-.3 1.5.2 1.4 1.4z"/></svg>'
    };

    function paintSocials() {
        var live = SOCIALS.filter(function (s) { return s.url; });
        var rows = document.querySelectorAll('[data-social-row]');
        for (var i = 0; i < rows.length; i++) {
            rows[i].innerHTML = live.map(function (s) {
                return '<a class="social-btn" href="' + s.url + '" target="_blank" rel="noopener">' +
                    (ICONS[s.key] || '') + '<span>' + s.label + '</span>' +
                    (s.handle ? '<span class="handle">' + s.handle + '</span>' : '') + '</a>';
            }).join('');
        }
        var lists = document.querySelectorAll('[data-social-list]');
        for (var j = 0; j < lists.length; j++) {
            var html = live.map(function (s) {
                return '<li><a href="' + s.url + '" target="_blank" rel="noopener">' + s.label + '</a></li>';
            }).join('');
            lists[j].insertAdjacentHTML('afterbegin', html);
        }
    }
    paintSocials();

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
/* ---------------- language choice ---------------- */
(function () {
    var KEY = 'ren-lang';
    var pageLang = document.documentElement.getAttribute('lang') || 'ar';
    var stored = null;
    try { stored = localStorage.getItem(KEY); } catch (e) { }

    if (stored && stored !== pageLang) {
        var pick = document.querySelector('.lang-switch a[data-lang="' + stored + '"][data-twin="1"]');
        if (pick) { location.replace(pick.getAttribute('href')); return; }
    }

    var box = document.querySelector('.lang-switch');
    if (box) {
        box.addEventListener('click', function (e) {
            var a = e.target.closest ? e.target.closest('a[data-lang]') : null;
            if (!a) return;
            try { localStorage.setItem(KEY, a.getAttribute('data-lang')); } catch (err) { }
        });
    }

    document.addEventListener('click', function (e) {
        var open = document.querySelector('.lang-switch[open]');
        if (open && !open.contains(e.target)) open.removeAttribute('open');
    });
})();

})();
