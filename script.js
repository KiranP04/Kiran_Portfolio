(() => {
    'use strict';

    const root = document.documentElement;

    // 1. Theme Toggle (persisted in localStorage)
    const themeToggle = document.getElementById('theme-toggle');
    const themeIcon = themeToggle?.querySelector('.theme-icon');

    function applyTheme(theme) {
        root.setAttribute('data-theme', theme);
        if (themeIcon) {
            themeIcon.textContent = theme === 'dark' ? '☀' : '☾';
        }
        if (themeToggle) {
            themeToggle.setAttribute(
                'aria-label',
                theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'
            );
        }
    }

    const savedTheme = (() => {
        try {
            return localStorage.getItem('kp_portfolio_theme');
        } catch {
            return null;
        }
    })();

    applyTheme(savedTheme === 'light' ? 'light' : 'dark');

    themeToggle?.addEventListener('click', () => {
        const nextTheme = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
        applyTheme(nextTheme);
        try {
            localStorage.setItem('kp_portfolio_theme', nextTheme);
        } catch {
            // Ignore storage restrictions
        }
    });

    // 2. Mobile Navigation Drawer
    const navToggle = document.getElementById('nav-toggle');
    const navLinks = document.getElementById('nav-links');

    function setMenuOpen(open) {
        if (!navToggle || !navLinks) return;
        navLinks.classList.toggle('open', open);
        navToggle.setAttribute('aria-expanded', String(open));
        navToggle.setAttribute('aria-label', open ? 'Close navigation menu' : 'Open navigation menu');
    }

    navToggle?.addEventListener('click', () => {
        const isOpen = navLinks?.classList.contains('open');
        setMenuOpen(!isOpen);
    });

    navLinks?.addEventListener('click', (event) => {
        if (event.target instanceof HTMLElement && event.target.tagName === 'A') {
            setMenuOpen(false);
        }
    });

    document.addEventListener('click', (event) => {
        if (!navLinks?.classList.contains('open')) return;
        const target = event.target;
        if (
            target instanceof Node &&
            !navLinks.contains(target) &&
            !navToggle?.contains(target)
        ) {
            setMenuOpen(false);
        }
    });

    // 3. Scroll Progress & Active Section Spy
    const scrollProgress = document.getElementById('scroll-progress');
    const navAnchors = Array.from(document.querySelectorAll('.nav-links a[href^="#"]'));
    const observedSections = navAnchors
        .map((a) => document.querySelector(a.getAttribute('href')))
        .filter(Boolean);

    function updateScrollUI() {
        const scrollTop = window.scrollY;
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
        const progress = docHeight > 0 ? Math.min(100, (scrollTop / docHeight) * 100) : 0;
        if (scrollProgress) {
            scrollProgress.style.width = `${progress}%`;
        }

        let currentId = '';
        const offset = 140;
        for (const section of observedSections) {
            if (section.offsetTop - offset <= scrollTop) {
                currentId = section.id;
            }
        }

        navAnchors.forEach((anchor) => {
            const matches = anchor.getAttribute('href') === `#${currentId}`;
            anchor.classList.toggle('active', matches);
        });
    }

    window.addEventListener('scroll', updateScrollUI, { passive: true });
    updateScrollUI();

    // 4. Reveal on Scroll
    const revealElements = document.querySelectorAll('.reveal');
    if ('IntersectionObserver' in window) {
        const revealObserver = new IntersectionObserver(
            (entries, observer) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('visible');
                        observer.unobserve(entry.target);
                    }
                });
            },
            { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
        );
        revealElements.forEach((el) => revealObserver.observe(el));
    } else {
        revealElements.forEach((el) => el.classList.add('visible'));
    }

    // 5. Interactive Hero Test Suite Runner
    const runSuiteBtn = document.getElementById('run-suite-btn');
    const suiteRows = Array.from(document.querySelectorAll('#suite-results .suite-row'));
    let suiteRunning = false;

    runSuiteBtn?.addEventListener('click', () => {
        if (suiteRunning || suiteRows.length === 0) return;
        suiteRunning = true;
        runSuiteBtn.disabled = true;
        runSuiteBtn.textContent = 'Running...';

        suiteRows.forEach((row) => {
            const badge = row.querySelector('.suite-badge');
            const time = row.querySelector('.suite-time');
            if (badge) {
                badge.textContent = 'RUN';
                badge.classList.remove('pass');
                badge.classList.add('running');
            }
            if (time) {
                time.textContent = '...';
            }
        });

        const durations = [390, 295, 480];
        suiteRows.forEach((row, index) => {
            setTimeout(() => {
                const badge = row.querySelector('.suite-badge');
                const time = row.querySelector('.suite-time');
                if (badge) {
                    badge.textContent = 'PASS';
                    badge.classList.remove('running');
                    badge.classList.add('pass');
                }
                if (time) {
                    time.textContent = `${durations[index] ?? 350}ms`;
                }

                if (index === suiteRows.length - 1) {
                    suiteRunning = false;
                    runSuiteBtn.disabled = false;
                    runSuiteBtn.innerHTML = '<span aria-hidden="true">▶</span> Run Suite';
                }
            }, (index + 1) * 420);
        });
    });

    // 6. Filter Controls (Skills & Projects)
    function setupFilterGroup(buttonSelector, cardSelector, dataAttr, cardAttr) {
        const buttons = Array.from(document.querySelectorAll(buttonSelector));
        const cards = Array.from(document.querySelectorAll(cardSelector));

        buttons.forEach((button) => {
            button.addEventListener('click', () => {
                const filterValue = button.getAttribute(dataAttr) || 'all';

                buttons.forEach((btn) => {
                    const active = btn === button;
                    btn.classList.toggle('active', active);
                    btn.setAttribute('aria-selected', String(active));
                });

                cards.forEach((card) => {
                    const category = card.getAttribute(cardAttr);
                    const show = filterValue === 'all' || category === filterValue;
                    card.classList.toggle('is-hidden', !show);
                    if (show) {
                        card.classList.add('visible');
                    }
                });
            });
        });
    }

    setupFilterGroup('[data-skill-filter]', '.skill-card', 'data-skill-filter', 'data-skill-cat');
    setupFilterGroup('[data-project-filter]', '.project-card', 'data-project-filter', 'data-project-cat');

    // 7. QA Artifact Tabs
    const artifactTabs = Array.from(document.querySelectorAll('.artifact-tab'));
    const artifactViews = Array.from(document.querySelectorAll('.artifact-view'));

    artifactTabs.forEach((tab) => {
        tab.addEventListener('click', () => {
            const targetId = `artifact-${tab.getAttribute('data-artifact')}`;

            artifactTabs.forEach((t) => {
                const active = t === tab;
                t.classList.toggle('active', active);
                t.setAttribute('aria-selected', String(active));
            });

            artifactViews.forEach((view) => {
                const isTarget = view.id === targetId;
                view.classList.toggle('active', isTarget);
                view.hidden = !isTarget;
            });
        });
    });

    // 8. Project Detail Modal
    const projectDetails = {
        banking: {
            tag: 'QA Automation · Selenium & TestNG',
            title: 'Banking Application Automation Testing',
            summary:
                'End-to-end automated regression and functional verification suite built for core banking authentication and fund transfer workflows.',
            bullets: [
                'Automated positive and negative login scenarios covering valid credentials and invalid login error states.',
                'Validated fund transfer input rules using TestNG assertions so valid amounts pass and invalid values are rejected.',
                'Structured repeatable functional test suites managed with Maven and TestNG XML configurations.'
            ],
            tags: ['Java', 'Selenium WebDriver', 'TestNG', 'Maven']
        },
        bmi: {
            tag: 'Backend & API · Role-Based Access',
            title: 'BMI Calculator Application',
            summary:
                'Spring Boot REST API application supporting user and admin roles with persistent health and BMI history in PostgreSQL.',
            bullets: [
                'Implemented RESTful endpoints secured with Spring Security role-based authorization.',
                'Persisted BMI calculations and user health records via JPA and Hibernate.',
                'Designed clean separation between controller validation, service logic, and relational persistence.'
            ],
            tags: ['Java', 'Spring Boot', 'PostgreSQL', 'Spring Security', 'JPA / Hibernate']
        },
        sms: {
            tag: 'Database Design · Relational Integrity',
            title: 'Student Management System Database',
            summary:
                'Normalized relational database schema modeling academic operations across students, trainers, courses, batches, exams, and fees.',
            bullets: [
                'Modeled interconnected tables for students, courses, trainers, batches, exams, and fee records.',
                'Enforced strict referential integrity using primary keys and foreign key relationships.',
                'Structured for reliable SQL querying, reporting, and backend data validation.'
            ],
            tags: ['SQL', 'RDBMS', 'Primary & Foreign Keys']
        }
    };

    const modal = document.getElementById('project-modal');
    const modalClose = document.getElementById('modal-close');
    const modalTag = document.getElementById('modal-tag');
    const modalTitle = document.getElementById('modal-title');
    const modalSummary = document.getElementById('modal-summary');
    const modalBullets = document.getElementById('modal-bullets');
    const modalTags = document.getElementById('modal-tags');
    let lastFocusedTrigger = null;

    function openProjectModal(key, triggerEl) {
        const data = projectDetails[key];
        if (!data || !modal) return;

        lastFocusedTrigger = triggerEl;
        if (modalTag) modalTag.textContent = data.tag;
        if (modalTitle) modalTitle.textContent = data.title;
        if (modalSummary) modalSummary.textContent = data.summary;

        if (modalBullets) {
            modalBullets.innerHTML = '';
            data.bullets.forEach((item) => {
                const li = document.createElement('li');
                li.textContent = item;
                modalBullets.appendChild(li);
            });
        }

        if (modalTags) {
            modalTags.innerHTML = '';
            data.tags.forEach((tagText) => {
                const span = document.createElement('span');
                span.className = 'project-tag';
                span.textContent = tagText;
                modalTags.appendChild(span);
            });
        }

        modal.hidden = false;
        modalClose?.focus();
    }

    function closeProjectModal() {
        if (!modal || modal.hidden) return;
        modal.hidden = true;
        if (lastFocusedTrigger instanceof HTMLElement) {
            lastFocusedTrigger.focus();
        }
    }

    document.querySelectorAll('.project-detail-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
            const key = btn.getAttribute('data-project');
            if (key) openProjectModal(key, btn);
        });
    });

    modalClose?.addEventListener('click', closeProjectModal);
    modal?.addEventListener('click', (event) => {
        if (event.target === modal) {
            closeProjectModal();
        }
    });

    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape') {
            closeProjectModal();
            setMenuOpen(false);
        }
    });

    // 9. Copy Email Button
    const copyEmailBtn = document.getElementById('copy-email-btn');
    const copyFeedback = document.getElementById('copy-feedback');

    copyEmailBtn?.addEventListener('click', async () => {
        const email = copyEmailBtn.getAttribute('data-email');
        if (!email) return;

        let copied = false;
        if (navigator.clipboard?.writeText) {
            try {
                await navigator.clipboard.writeText(email);
                copied = true;
            } catch {
                copied = false;
            }
        }

        if (!copied) {
            const tempInput = document.createElement('input');
            tempInput.value = email;
            document.body.appendChild(tempInput);
            tempInput.select();
            try {
                copied = document.execCommand('copy');
            } catch {
                copied = false;
            }
            document.body.removeChild(tempInput);
        }

        if (copyFeedback) {
            copyFeedback.textContent = copied
                ? 'Email copied to clipboard.'
                : 'Copy unavailable — please use kiranpatil472004@gmail.com';
            setTimeout(() => {
                copyFeedback.textContent = '';
            }, 3000);
        }
    });
})();
