// ===== US DRIVING MASTER — Main Application =====

(function() {
    'use strict';

    const PREFIX = 'dm_';
    const TOTAL_DAYS = 30;

    // ===== STATE =====
    const state = {
        currentPage: 'home',
        previousPage: null,
        streak: parseInt(localStorage.getItem(PREFIX + 'streak') || '0'),
        lastVisit: localStorage.getItem(PREFIX + 'lastVisit') || '',
        completedDays: JSON.parse(localStorage.getItem(PREFIX + 'completedDays') || '[]'),
        xp: parseInt(localStorage.getItem(PREFIX + 'xp') || '0'),
        wrongAnswers: JSON.parse(localStorage.getItem(PREFIX + 'wrongAnswers') || '[]'),
        quizzesTaken: parseInt(localStorage.getItem(PREFIX + 'quizzesTaken') || '0'),
        totalCorrect: parseInt(localStorage.getItem(PREFIX + 'totalCorrect') || '0'),
        currentDayView: null,
        practiceIndex: 0,
        practiceAnswered: false,
        quizQuestions: [],
        quizIndex: 0,
        quizCorrect: 0,
        quizAnswered: false,
        quizActive: false
    };

    // ===== HELPERS =====
    function $(sel) { return document.querySelector(sel); }
    function $$(sel) { return document.querySelectorAll(sel); }
    function save(key, val) {
        localStorage.setItem(PREFIX + key, typeof val === 'object' ? JSON.stringify(val) : String(val));
    }

    function updateStreak() {
        const today = new Date().toDateString();
        if (state.lastVisit !== today) {
            const yesterday = new Date(Date.now() - 86400000).toDateString();
            if (state.lastVisit === yesterday) {
                state.streak++;
            } else if (state.lastVisit !== '') {
                state.streak = 1;
            } else {
                state.streak = 1;
            }
            state.lastVisit = today;
            save('streak', state.streak);
            save('lastVisit', state.lastVisit);
        }
    }

    function addXP(amount) {
        state.xp += amount;
        save('xp', state.xp);
        updateAllStats();
    }

    function getCurrentDay() {
        const done = state.completedDays.length;
        return Math.min(done + 1, TOTAL_DAYS);
    }

    function isDayUnlocked(dayNum) {
        if (dayNum === 1) return true;
        return state.completedDays.includes(dayNum - 1);
    }

    function isDayCompleted(dayNum) {
        return state.completedDays.includes(dayNum);
    }

    // ===== NAVIGATION =====
    function navigateTo(page, data) {
        state.previousPage = state.currentPage;
        state.currentPage = page;

        $$('.page').forEach(p => p.classList.remove('active'));
        $$('.tab-btn').forEach(t => t.classList.remove('active'));
        $$('.side-menu-items li').forEach(l => l.classList.remove('active'));

        const backBtn = $('#back-btn');
        const menuBtn = $('#menu-btn');

        if (page === 'day-view') {
            backBtn.classList.add('visible');
            menuBtn.style.display = 'none';
            const dayData = COURSE_DATA.days[data - 1];
            $('#page-title').textContent = 'יום ' + data;
            state.currentDayView = data;
            state.practiceIndex = 0;
            state.practiceAnswered = false;
            renderDayView(data);
        } else {
            backBtn.classList.remove('visible');
            menuBtn.style.display = '';
            const titles = { home: 'US Driving Master', schedule: 'לוח זמנים', quiz: 'מבחן DMV', review: 'חזרה על שגיאות' };
            $('#page-title').textContent = titles[page] || 'US Driving Master';
        }

        const pageEl = $('#page-' + page);
        if (pageEl) pageEl.classList.add('active');

        const tabBtn = $(`.tab-btn[data-page="${page}"]`);
        if (tabBtn) tabBtn.classList.add('active');

        const menuItem = $(`.side-menu-items li[data-page="${page}"]`);
        if (menuItem) menuItem.classList.add('active');

        const container = $('#pages-container');
        if (container) container.scrollTop = 0;

        closeSideMenu();

        if (page === 'home') renderHome();
        if (page === 'schedule') renderSchedule();
        if (page === 'quiz' && !state.quizActive) renderQuizStart();
        if (page === 'review') renderReview();
    }

    // ===== SIDE MENU =====
    function openSideMenu() {
        $('#side-menu').classList.add('open');
        $('#side-menu-overlay').classList.add('visible');
    }
    function closeSideMenu() {
        $('#side-menu').classList.remove('open');
        $('#side-menu-overlay').classList.remove('visible');
    }

    // ===== UPDATE STATS =====
    function updateAllStats() {
        const done = state.completedDays.length;
        const pct = Math.round((done / TOTAL_DAYS) * 100);

        if ($('#streak-count')) $('#streak-count').textContent = state.streak;
        if ($('#menu-streak')) $('#menu-streak').textContent = state.streak;
        if ($('#menu-days-done')) $('#menu-days-done').textContent = done;
        if ($('#menu-xp')) $('#menu-xp').textContent = state.xp;

        if ($('#stat-days')) $('#stat-days').textContent = done;
        if ($('#stat-streak')) $('#stat-streak').textContent = state.streak;
        if ($('#stat-xp')) $('#stat-xp').textContent = state.xp;

        if ($('#home-days-done')) $('#home-days-done').textContent = done + '/30';
        if ($('#home-correct')) $('#home-correct').textContent = state.totalCorrect;
        if ($('#home-quizzes')) $('#home-quizzes').textContent = state.quizzesTaken;

        if ($('#daily-percent')) $('#daily-percent').textContent = pct + '%';
        if ($('#daily-progress-ring')) {
            const circumference = 2 * Math.PI * 52;
            const offset = circumference - (pct / 100) * circumference;
            $('#daily-progress-ring').style.strokeDashoffset = offset;
        }

        if ($('#user-level-display')) {
            $('#user-level-display').textContent = 'יום ' + getCurrentDay() + ' מתוך 30';
        }
    }

    // ===== RENDER HOME =====
    function renderHome() {
        updateAllStats();

        const hour = new Date().getHours();
        let greeting = 'היי שחר';
        let sub = 'מוכן ללמוד נהיגה היום?';
        if (hour < 12) { greeting = 'בוקר טוב שחר'; sub = 'בוא נתחיל את היום עם שיעור נהיגה'; }
        else if (hour < 17) { greeting = 'צהריים טובים שחר'; sub = 'זמן מצוין ללמוד חוקי נהיגה'; }
        else if (hour < 21) { greeting = 'ערב טוב שחר'; sub = 'בוא נתרגל לפני שהיום נגמר'; }
        else { greeting = 'לילה טוב שחר'; sub = 'שיעור קצר לפני השינה?'; }

        $('#greeting-text').textContent = greeting;
        $('#greeting-sub').textContent = sub;

        const actions = $('#home-actions');
        const currentDay = getCurrentDay();
        const dayData = COURSE_DATA.days[currentDay - 1];

        let html = '';
        if (dayData && !isDayCompleted(currentDay)) {
            html += `
                <button class="action-card" onclick="app.openDay(${currentDay})">
                    <div class="action-icon gradient-blue">
                        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="5 3 19 12 5 21 5 3"/></svg>
                    </div>
                    <div class="action-text">
                        <div class="action-title">יום ${currentDay}: ${dayData.title}</div>
                        <div class="action-desc">${dayData.desc}</div>
                    </div>
                    <svg class="action-arrow" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="15 18 9 12 15 6"/></svg>
                </button>`;
        }

        html += `
            <button class="action-card" onclick="app.navigate('quiz')">
                <div class="action-icon gradient-purple">
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
                </div>
                <div class="action-text">
                    <div class="action-title">מבחן DMV</div>
                    <div class="action-desc">25 שאלות אקראיות כמו במבחן אמיתי</div>
                </div>
                <svg class="action-arrow" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="15 18 9 12 15 6"/></svg>
            </button>`;

        if (state.wrongAnswers.length > 0) {
            html += `
                <button class="action-card" onclick="app.navigate('review')">
                    <div class="action-icon gradient-red">
                        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
                    </div>
                    <div class="action-text">
                        <div class="action-title">חזרה על שגיאות</div>
                        <div class="action-desc">${state.wrongAnswers.length} שאלות לחזרה</div>
                    </div>
                    <svg class="action-arrow" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="15 18 9 12 15 6"/></svg>
                </button>`;
        }

        actions.innerHTML = html;
    }

    // ===== RENDER SCHEDULE =====
    function renderSchedule() {
        const list = $('#schedule-list');
        const done = state.completedDays.length;
        const pct = Math.round((done / TOTAL_DAYS) * 100);

        $('#schedule-done-count').textContent = done;
        $('#schedule-progress-fill').style.width = pct + '%';

        let html = '';
        for (let week = 0; week < 5; week++) {
            const weekStart = week * 7 + 1;
            const weekEnd = Math.min(weekStart + 6, TOTAL_DAYS);
            if (weekStart > TOTAL_DAYS) break;

            html += `<div class="week-section"><div class="week-title">שבוע ${week + 1}</div>`;

            for (let d = weekStart; d <= weekEnd; d++) {
                const dayData = COURSE_DATA.days[d - 1];
                if (!dayData) continue;

                const completed = isDayCompleted(d);
                const unlocked = isDayUnlocked(d);
                const current = d === getCurrentDay() && !completed;

                let cls = 'day-card';
                if (completed) cls += ' completed';
                else if (current) cls += ' current';
                else if (!unlocked) cls += ' locked';

                let statusIcon = '';
                if (completed) {
                    statusIcon = '<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/></svg>';
                } else if (!unlocked) {
                    statusIcon = '<svg class="lock-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>';
                } else {
                    statusIcon = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="15 18 9 12 15 6"/></svg>';
                }

                html += `
                    <div class="${cls}" ${unlocked ? `onclick="app.openDay(${d})"` : ''}>
                        <div class="day-number">${d}</div>
                        <div class="day-info">
                            <div class="day-title">${dayData.title}</div>
                            <div class="day-desc">${dayData.desc}</div>
                        </div>
                        <div class="day-status">${statusIcon}</div>
                    </div>`;
            }

            html += '</div>';
        }

        list.innerHTML = html;
    }

    // ===== RENDER DAY VIEW =====
    function renderDayView(dayNum) {
        const dayData = COURSE_DATA.days[dayNum - 1];
        if (!dayData) return;

        const completed = isDayCompleted(dayNum);
        const container = $('#day-view-content');

        let topicsHtml = dayData.topics.map(t => `<span class="topic-tag">${t}</span>`).join('');

        let html = `
            <div class="day-view-header">
                <div class="day-view-badge">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
                    יום ${dayNum} מתוך 30
                </div>
                <h1 class="day-view-title">${dayData.title}</h1>
                <p class="day-view-desc">${dayData.desc}</p>
                <div class="topics-strip">${topicsHtml}</div>
            </div>

            <div class="video-section">
                <div class="section-title">סרטון לימוד</div>
                <div class="video-container">
                    <iframe
                        src="https://www.youtube.com/embed/${dayData.videoId}?rel=0&modestbranding=1"
                        title="${dayData.videoTitle}"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowfullscreen
                        loading="lazy"
                    ></iframe>
                </div>
                <div class="video-title-bar">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M19.615 3.184c-3.604-.246-11.631-.245-15.23 0C.488 3.45.029 5.804 0 12c.029 6.185.484 8.549 4.385 8.816 3.6.245 11.626.246 15.23 0C23.512 20.55 23.971 18.196 24 12c-.029-6.185-.484-8.549-4.385-8.816zM9 16V8l8 4-8 4z"/></svg>
                    <span class="video-title-text">${dayData.videoTitle}</span>
                </div>
            </div>

            <div class="practice-section">
                <div class="section-title">
                    תרגול
                    <span class="practice-count" id="practice-counter">1/${dayData.practice.length}</span>
                </div>
                <div id="practice-area"></div>
            </div>

            <button class="complete-day-btn ${completed ? 'completed' : ''}" id="complete-day-btn"
                ${completed ? '' : `onclick="app.completeDay(${dayNum})"`}>
                ${completed ? 'יום זה הושלם' : 'סיימתי את היום'}
            </button>`;

        container.innerHTML = html;
        renderPracticeQuestion(dayNum, 0);
    }

    function renderPracticeQuestion(dayNum, qIndex) {
        const dayData = COURSE_DATA.days[dayNum - 1];
        const q = dayData.practice[qIndex];
        if (!q) return;

        state.practiceIndex = qIndex;
        state.practiceAnswered = false;

        const counter = $('#practice-counter');
        if (counter) counter.textContent = (qIndex + 1) + '/' + dayData.practice.length;

        const area = $('#practice-area');
        const letters = ['A', 'B', 'C', 'D'];

        let optionsHtml = q.options.map((opt, i) => `
            <button class="option-btn" data-index="${i}" onclick="app.answerPractice(${dayNum}, ${qIndex}, ${i})">
                <span class="option-letter">${letters[i]}</span>
                <span>${opt}</span>
            </button>
        `).join('');

        area.innerHTML = `
            <div class="question-card">
                <div class="question-number">שאלה ${qIndex + 1}</div>
                <div class="question-text">${q.q}</div>
                <div class="options-list">${optionsHtml}</div>
                <div class="explanation" id="explanation">${q.explain}</div>
            </div>
            <div class="practice-nav">
                <button class="practice-nav-btn" onclick="app.prevPractice(${dayNum})" ${qIndex === 0 ? 'disabled' : ''}>הקודם</button>
                <button class="practice-nav-btn primary" onclick="app.nextPractice(${dayNum})" ${qIndex >= dayData.practice.length - 1 ? 'disabled' : ''}>הבא</button>
            </div>`;
    }

    function answerPractice(dayNum, qIndex, selected) {
        if (state.practiceAnswered) return;
        state.practiceAnswered = true;

        const q = COURSE_DATA.days[dayNum - 1].practice[qIndex];
        const buttons = $$('#practice-area .option-btn');

        buttons.forEach((btn, i) => {
            btn.classList.add('disabled');
            if (i === q.correct) btn.classList.add('correct');
            if (i === selected && i !== q.correct) btn.classList.add('wrong');
        });

        $('#explanation').classList.add('visible');

        if (selected === q.correct) {
            state.totalCorrect++;
            save('totalCorrect', state.totalCorrect);
            addXP(10);
        } else {
            const wrongEntry = {
                q: q.q,
                correct: q.options[q.correct],
                explain: q.explain,
                day: dayNum
            };
            const exists = state.wrongAnswers.some(w => w.q === q.q);
            if (!exists) {
                state.wrongAnswers.push(wrongEntry);
                save('wrongAnswers', state.wrongAnswers);
            }
        }
    }

    function nextPractice(dayNum) {
        const dayData = COURSE_DATA.days[dayNum - 1];
        if (state.practiceIndex < dayData.practice.length - 1) {
            renderPracticeQuestion(dayNum, state.practiceIndex + 1);
        }
    }

    function prevPractice(dayNum) {
        if (state.practiceIndex > 0) {
            renderPracticeQuestion(dayNum, state.practiceIndex - 1);
        }
    }

    function completeDay(dayNum) {
        if (!state.completedDays.includes(dayNum)) {
            state.completedDays.push(dayNum);
            save('completedDays', state.completedDays);
            addXP(50);

            const btn = $('#complete-day-btn');
            if (btn) {
                btn.classList.add('completed');
                btn.textContent = 'יום זה הושלם';
                btn.onclick = null;
            }
            updateAllStats();
        }
    }

    // ===== QUIZ =====
    function renderQuizStart() {
        state.quizActive = false;
        const content = $('#quiz-content');
        content.innerHTML = `
            <div class="quiz-start">
                <div class="quiz-icon">
                    <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
                </div>
                <h2>מבחן DMV</h2>
                <p>25 שאלות אקראיות מכל החומר. עובר ב-80%.<br>מוכן?</p>
                <button class="quiz-start-btn" onclick="app.startQuiz()">התחל מבחן</button>
            </div>`;
    }

    function startQuiz() {
        const allQuestions = [];
        COURSE_DATA.days.forEach((day, idx) => {
            day.practice.forEach(q => {
                allQuestions.push({ ...q, day: idx + 1 });
            });
        });

        // Shuffle and pick 25
        for (let i = allQuestions.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [allQuestions[i], allQuestions[j]] = [allQuestions[j], allQuestions[i]];
        }

        state.quizQuestions = allQuestions.slice(0, 25);
        state.quizIndex = 0;
        state.quizCorrect = 0;
        state.quizAnswered = false;
        state.quizActive = true;

        renderQuizQuestion();
    }

    function renderQuizQuestion() {
        const q = state.quizQuestions[state.quizIndex];
        if (!q) return;

        state.quizAnswered = false;
        const content = $('#quiz-content');
        const total = state.quizQuestions.length;
        const pct = Math.round(((state.quizIndex) / total) * 100);
        const letters = ['A', 'B', 'C', 'D'];

        let optionsHtml = q.options.map((opt, i) => `
            <button class="option-btn" data-index="${i}" onclick="app.answerQuiz(${i})">
                <span class="option-letter">${letters[i]}</span>
                <span>${opt}</span>
            </button>
        `).join('');

        content.innerHTML = `
            <div class="quiz-progress">
                <div class="quiz-progress-bar"><div class="quiz-progress-fill" style="width:${pct}%"></div></div>
                <span class="quiz-progress-text">${state.quizIndex + 1}/${total}</span>
            </div>
            <div class="question-card">
                <div class="question-number">שאלה ${state.quizIndex + 1}</div>
                <div class="question-text">${q.q}</div>
                <div class="options-list">${optionsHtml}</div>
                <div class="explanation" id="quiz-explanation">${q.explain}</div>
            </div>
            <div class="practice-nav" style="display:none" id="quiz-nav">
                <button class="practice-nav-btn primary" onclick="app.nextQuizQuestion()">
                    ${state.quizIndex < total - 1 ? 'שאלה הבאה' : 'סיים מבחן'}
                </button>
            </div>`;
    }

    function answerQuiz(selected) {
        if (state.quizAnswered) return;
        state.quizAnswered = true;

        const q = state.quizQuestions[state.quizIndex];
        const buttons = $$('#quiz-content .option-btn');

        buttons.forEach((btn, i) => {
            btn.classList.add('disabled');
            if (i === q.correct) btn.classList.add('correct');
            if (i === selected && i !== q.correct) btn.classList.add('wrong');
        });

        $('#quiz-explanation').classList.add('visible');
        $('#quiz-nav').style.display = 'flex';

        if (selected === q.correct) {
            state.quizCorrect++;
            addXP(5);
        } else {
            const wrongEntry = { q: q.q, correct: q.options[q.correct], explain: q.explain, day: q.day };
            const exists = state.wrongAnswers.some(w => w.q === q.q);
            if (!exists) {
                state.wrongAnswers.push(wrongEntry);
                save('wrongAnswers', state.wrongAnswers);
            }
        }
    }

    function nextQuizQuestion() {
        state.quizIndex++;
        if (state.quizIndex >= state.quizQuestions.length) {
            renderQuizResult();
        } else {
            renderQuizQuestion();
        }
    }

    function renderQuizResult() {
        state.quizActive = false;
        state.quizzesTaken++;
        save('quizzesTaken', state.quizzesTaken);

        const total = state.quizQuestions.length;
        const correct = state.quizCorrect;
        const pct = Math.round((correct / total) * 100);
        const passed = pct >= 80;
        const color = passed ? 'var(--green)' : 'var(--red)';
        const circumference = 2 * Math.PI * 65;
        const offset = circumference - (pct / 100) * circumference;

        const content = $('#quiz-content');
        content.innerHTML = `
            <div class="quiz-result">
                <div class="quiz-score-ring">
                    <svg width="160" height="160" viewBox="0 0 160 160">
                        <circle class="quiz-score-bg" cx="80" cy="80" r="65"/>
                        <circle class="quiz-score-fill" cx="80" cy="80" r="65"
                            style="stroke: ${color}; stroke-dasharray: ${circumference}; stroke-dashoffset: ${offset};"/>
                    </svg>
                    <div class="quiz-score-text">
                        <div class="quiz-score-percent" style="color: ${color}">${pct}%</div>
                        <div class="quiz-score-label">${correct}/${total} נכונות</div>
                    </div>
                </div>
                <h2>${passed ? 'עברת את המבחן!' : 'לא עברת הפעם'}</h2>
                <p>${passed ? 'כל הכבוד! אתה מוכן ל-DMV' : 'צריך 80% כדי לעבור. תתרגל ונסה שוב!'}</p>
                <div class="quiz-result-btns">
                    <button class="quiz-result-btn" onclick="app.navigate('review')">חזרה על שגיאות</button>
                    <button class="quiz-result-btn primary" onclick="app.startQuiz()">מבחן חדש</button>
                </div>
            </div>`;

        addXP(passed ? 100 : 25);
        updateAllStats();
    }

    // ===== REVIEW =====
    function renderReview() {
        const content = $('#review-content');
        if (state.wrongAnswers.length === 0) {
            content.innerHTML = `
                <div class="review-empty">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M9 12l2 2 4-4"/></svg>
                    <h3>אין שגיאות!</h3>
                    <p>ענית נכון על כל השאלות. כל הכבוד!</p>
                </div>`;
            return;
        }

        let html = `<p style="color:var(--text-secondary);margin-bottom:16px;font-size:14px;">${state.wrongAnswers.length} שאלות לחזרה</p>`;

        state.wrongAnswers.forEach((w, idx) => {
            html += `
                <div class="review-card">
                    <div class="review-card-q">${w.q}</div>
                    <div class="review-card-a">תשובה נכונה: ${w.correct}</div>
                    <div class="review-card-explain">${w.explain}</div>
                    <div class="review-card-day">יום ${w.day}</div>
                </div>`;
        });

        html += `<button class="complete-day-btn" style="background:var(--red);margin-top:20px;" onclick="app.clearWrong()">נקה שגיאות</button>`;
        content.innerHTML = html;
    }

    function clearWrong() {
        state.wrongAnswers = [];
        save('wrongAnswers', state.wrongAnswers);
        renderReview();
    }

    // ===== SETTINGS =====
    function resetProgress() {
        if (confirm('בטוח שאתה רוצה לאפס את כל ההתקדמות?')) {
            Object.keys(localStorage).forEach(key => {
                if (key.startsWith(PREFIX)) localStorage.removeItem(key);
            });
            location.reload();
        }
    }

    // ===== INIT =====
    function init() {
        updateStreak();

        // Splash screen
        setTimeout(function() {
            const splash = $('#splash-screen');
            splash.classList.add('fade-out');
            $('#app').classList.remove('hidden');
            setTimeout(function() { splash.style.display = 'none'; }, 600);
        }, 1500);

        // Navigation events
        $$('.tab-btn').forEach(btn => {
            btn.addEventListener('click', function() {
                navigateTo(this.dataset.page);
            });
        });

        $$('.side-menu-items li').forEach(item => {
            item.addEventListener('click', function() {
                navigateTo(this.dataset.page);
            });
        });

        $('#menu-btn').addEventListener('click', openSideMenu);
        $('#side-menu-overlay').addEventListener('click', closeSideMenu);

        $('#back-btn').addEventListener('click', function() {
            const prev = state.previousPage || 'schedule';
            navigateTo(prev === 'day-view' ? 'schedule' : prev);
        });

        // Settings
        $('#settings-btn').addEventListener('click', function() {
            closeSideMenu();
            $('#settings-modal').classList.add('visible');
        });
        $('#settings-close').addEventListener('click', function() {
            $('#settings-modal').classList.remove('visible');
        });
        $('#settings-modal').addEventListener('click', function(e) {
            if (e.target === this) this.classList.remove('visible');
        });
        $('#reset-progress-btn').addEventListener('click', resetProgress);

        // Initial render
        renderHome();
        updateAllStats();
    }

    // ===== PUBLIC API =====
    window.app = {
        navigate: navigateTo,
        openDay: function(d) { navigateTo('day-view', d); },
        answerPractice: answerPractice,
        nextPractice: nextPractice,
        prevPractice: prevPractice,
        completeDay: completeDay,
        startQuiz: startQuiz,
        answerQuiz: answerQuiz,
        nextQuizQuestion: nextQuizQuestion,
        clearWrong: clearWrong
    };

    // Start
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

})();
