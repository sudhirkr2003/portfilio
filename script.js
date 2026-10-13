/**
 * SUDHIR KUMAR | SOFTWARE ENGINEER PORTFOLIO
 * Core Interactive Logic, Particle Canvas, Terminal Emulator & UX Controllers
 */

document.addEventListener('DOMContentLoaded', () => {

  // ==========================================
  // 1. SOUND FX SYNTHESIZER (WEB AUDIO API)
  // ==========================================
  let soundEnabled = false;
  let audioCtx = null;

  function initAudio() {
    if (!audioCtx) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      audioCtx = new AudioContext();
    }
  }

  function playTone(freq, type = 'sine', duration = 0.08, vol = 0.04) {
    if (!soundEnabled) return;
    try {
      initAudio();
      if (audioCtx.state === 'suspended') {
        audioCtx.resume();
      }
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
      gain.gain.setValueAtTime(vol, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + duration);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + duration);
    } catch (e) {
      // Audio fallback silent
    }
  }

  const soundBtn = document.getElementById('sound-btn');
  if (soundBtn) {
    soundBtn.addEventListener('click', () => {
      soundEnabled = !soundEnabled;
      const onIcon = soundBtn.querySelector('.sound-on');
      const offIcon = soundBtn.querySelector('.sound-off');
      if (soundEnabled) {
        onIcon.classList.remove('hidden');
        offIcon.classList.add('hidden');
        showToast('🔊 Audio effects enabled');
        playTone(600, 'sine', 0.1, 0.06);
      } else {
        onIcon.classList.add('hidden');
        offIcon.classList.remove('hidden');
        showToast('🔇 Audio effects muted');
      }
    });
  }

  // ==========================================
  // 2. AMBIENT PARTICLE BACKGROUND CANVAS
  // ==========================================
  const canvas = document.getElementById('bg-canvas');
  if (canvas) {
    const ctx = canvas.getContext('2d');
    let width, height;
    let particles = [];
    const particleCount = window.innerWidth < 768 ? 38 : 75;
    let mouseX = -1000, mouseY = -1000;

    function resizeCanvas() {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    }

    class Particle {
      constructor() {
        this.reset();
      }
      reset() {
        this.x = Math.random() * width;
        this.y = Math.random() * height;
        this.vx = (Math.random() - 0.5) * 0.45;
        this.vy = (Math.random() - 0.5) * 0.45;
        this.radius = Math.random() * 1.6 + 0.6;
        this.alpha = Math.random() * 0.45 + 0.2;
      }
      update() {
        this.x += this.vx;
        this.y += this.vy;

        if (this.x < 0) this.x = width;
        if (this.x > width) this.x = 0;
        if (this.y < 0) this.y = height;
        if (this.y > height) this.y = 0;

        // Subtle repulsion from mouse
        const dx = mouseX - this.x;
        const dy = mouseY - this.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 90) {
          this.x -= (dx / dist) * 0.6;
          this.y -= (dy / dist) * 0.6;
        }
      }
      draw() {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(167, 139, 250, ${this.alpha})`;
        ctx.fill();
      }
    }

    function initParticles() {
      particles = [];
      for (let i = 0; i < particleCount; i++) {
        particles.push(new Particle());
      }
    }

    function animateParticles() {
      ctx.clearRect(0, 0, width, height);

      // Draw connecting lines
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x;
          const dy = particles[i].y - particles[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 110) {
            ctx.beginPath();
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.strokeStyle = `rgba(139, 92, 246, ${0.15 * (1 - dist / 110)})`;
            ctx.lineWidth = 0.8;
            ctx.stroke();
          }
        }
      }

      particles.forEach(p => {
        p.update();
        p.draw();
      });

      requestAnimationFrame(animateParticles);
    }

    window.addEventListener('resize', () => {
      resizeCanvas();
      initParticles();
    });

    window.addEventListener('mousemove', (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
    });

    resizeCanvas();
    initParticles();
    animateParticles();
  }

  // ==========================================
  // 3. TOAST NOTIFICATION SYSTEM
  // ==========================================
  const toastEl = document.getElementById('toast');
  let toastTimer;

  function showToast(message) {
    if (!toastEl) return;
    toastEl.innerHTML = message;
    toastEl.classList.add('show');
    playTone(520, 'sine', 0.08, 0.04);

    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove('show');
    }, 2800);
  }

  // One-click copy buttons
  document.querySelectorAll('.copy-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const val = btn.getAttribute('data-copy');
      if (val) {
        navigator.clipboard.writeText(val).then(() => {
          showToast(`✅ Copied to clipboard: <strong>${val}</strong>`);
          playTone(800, 'triangle', 0.1, 0.05);
        }).catch(() => {
          showToast(`📋 ${val}`);
        });
      }
    });
  });

  // ==========================================
  // 4. CUSTOM MAGNETIC CURSOR
  // ==========================================
  const cursorDot = document.getElementById('cursor-dot');
  const cursorGlow = document.getElementById('cursor-glow');

  if (cursorDot && cursorGlow) {
    let curX = -100, curY = -100;
    let glowX = -100, glowY = -100;

    window.addEventListener('mousemove', (e) => {
      curX = e.clientX;
      curY = e.clientY;
      cursorDot.style.left = `${curX}px`;
      cursorDot.style.top = `${curY}px`;
    });

    function renderCursor() {
      glowX += (curX - glowX) * 0.15;
      glowY += (curY - glowY) * 0.15;
      cursorGlow.style.left = `${glowX}px`;
      cursorGlow.style.top = `${glowY}px`;
      requestAnimationFrame(renderCursor);
    }
    renderCursor();

    const hoverables = document.querySelectorAll('a, button, input, select, textarea, .glass-card, .chip-cmd, .arch-node, .theme-opt');
    hoverables.forEach(el => {
      el.addEventListener('mouseenter', () => {
        cursorGlow.style.width = '54px';
        cursorGlow.style.height = '54px';
        cursorGlow.style.borderColor = 'var(--accent-bright)';
        cursorDot.style.transform = 'translate(-50%, -50%) scale(1.6)';
      });
      el.addEventListener('mouseleave', () => {
        cursorGlow.style.width = '36px';
        cursorGlow.style.height = '36px';
        cursorGlow.style.borderColor = 'var(--accent-light)';
        cursorDot.style.transform = 'translate(-50%, -50%) scale(1)';
      });
    });
  }

  // ==========================================
  // 5. LIVE IST CLOCK (BENGALURU LOCAL TIME)
  // ==========================================
  const liveClock = document.getElementById('live-clock');
  function updateClock() {
    if (!liveClock) return;
    const now = new Date();
    // Format to Indian Standard Time (Asia/Kolkata)
    const options = {
      timeZone: 'Asia/Kolkata',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: true
    };
    const timeStr = new Intl.DateTimeFormat('en-US', options).format(now);
    liveClock.textContent = `${timeStr} IST`;
  }
  updateClock();
  setInterval(updateClock, 1000);

  // ==========================================
  // 6. DYNAMIC TYPEWRITER
  // ==========================================
  const typewriterEl = document.getElementById('typewriter');
  if (typewriterEl) {
    const roles = [
      'Software Engineer (B.Tech CSE 2025)',
      'Java Full Stack Developer',
      'Spring Boot & REST API Specialist',
      '5-Tier RBAC & Spring Security Architect',
      'Docker, MySQL & React.js Builder'
    ];
    let roleIdx = 0;
    let charIdx = 0;
    let isDeleting = false;
    let typingSpeed = 65;

    function typeLoop() {
      const currentRole = roles[roleIdx];
      if (isDeleting) {
        typewriterEl.textContent = currentRole.substring(0, charIdx - 1);
        charIdx--;
        typingSpeed = 35;
      } else {
        typewriterEl.textContent = currentRole.substring(0, charIdx + 1);
        charIdx++;
        typingSpeed = 65;
      }

      if (!isDeleting && charIdx === currentRole.length) {
        typingSpeed = 1800; // Pause at end of text
        isDeleting = true;
      } else if (isDeleting && charIdx === 0) {
        isDeleting = false;
        roleIdx = (roleIdx + 1) % roles.length;
        typingSpeed = 300; // Pause before typing next
      }

      setTimeout(typeLoop, typingSpeed);
    }
    setTimeout(typeLoop, 500);
  }

  // ==========================================
  // 7. THEME COLOR PALETTE SWITCHER
  // ==========================================
  const themeBtn = document.getElementById('theme-btn');
  const themePalette = document.getElementById('theme-palette');
  const themeDot = document.getElementById('theme-dot-indicator');

  if (themeBtn && themePalette) {
    themeBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      themePalette.classList.toggle('open');
      playTone(480, 'sine', 0.05);
    });

    document.addEventListener('click', () => {
      themePalette.classList.remove('open');
    });

    document.querySelectorAll('.theme-opt').forEach(opt => {
      opt.addEventListener('click', () => {
        const color = opt.getAttribute('data-color');
        document.body.setAttribute('data-theme', color);
        localStorage.setItem('sudhir-theme', color);

        document.querySelectorAll('.theme-opt').forEach(b => b.classList.remove('active'));
        opt.classList.add('active');

        // Color indication
        if (color === 'violet') themeDot.style.backgroundColor = '#8b5cf6';
        if (color === 'cyan') themeDot.style.backgroundColor = '#06b6d4';
        if (color === 'emerald') themeDot.style.backgroundColor = '#10b981';

        themePalette.classList.remove('open');
        showToast(`Theme changed to <strong>${color.toUpperCase()}</strong>`);
        playTone(680, 'sine', 0.08);
      });
    });

    // Load saved theme
    const savedTheme = localStorage.getItem('sudhir-theme');
    if (savedTheme) {
      document.body.setAttribute('data-theme', savedTheme);
      const activeOpt = document.querySelector(`.theme-opt[data-color="${savedTheme}"]`);
      if (activeOpt) {
        document.querySelectorAll('.theme-opt').forEach(b => b.classList.remove('active'));
        activeOpt.classList.add('active');
        if (savedTheme === 'violet') themeDot.style.backgroundColor = '#8b5cf6';
        if (savedTheme === 'cyan') themeDot.style.backgroundColor = '#06b6d4';
        if (savedTheme === 'emerald') themeDot.style.backgroundColor = '#10b981';
      }
    }
  }

  // ==========================================
  // 8. SCROLL PROGRESS & NAVBAR CONTROLLER
  // ==========================================
  const navbar = document.getElementById('navbar');
  const scrollProgress = document.getElementById('scroll-progress');
  const backToTop = document.getElementById('back-to-top');

  window.addEventListener('scroll', () => {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const scrollPercent = (scrollTop / docHeight) * 100;

    if (scrollProgress) {
      scrollProgress.style.width = `${scrollPercent}%`;
    }

    if (navbar) {
      navbar.classList.toggle('scrolled', scrollTop > 40);
    }

    if (backToTop) {
      backToTop.classList.toggle('show', scrollTop > 450);
    }
  });

  if (backToTop) {
    backToTop.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      playTone(700, 'sine', 0.08);
    });
  }

  // Mobile Menu Hamburger
  const hamburger = document.getElementById('hamburger');
  const navMenu = document.getElementById('nav-menu');

  if (hamburger && navMenu) {
    hamburger.addEventListener('click', () => {
      hamburger.classList.toggle('open');
      navMenu.classList.toggle('open');
      playTone(450, 'sine', 0.06);
    });

    document.querySelectorAll('.nav-link').forEach(link => {
      link.addEventListener('click', () => {
        hamburger.classList.remove('open');
        navMenu.classList.remove('open');
      });
    });
  }

  // ==========================================
  // 9. INTERACTIVE DEVELOPER TERMINAL (CLI)
  // ==========================================
  const termDrawer = document.getElementById('terminal-drawer');
  const termToggleBtn = document.getElementById('terminal-toggle-btn');
  const termCloseBtn = document.getElementById('term-close-btn');
  const termForm = document.getElementById('terminal-form');
  const termInput = document.getElementById('terminal-input');
  const termOutput = document.getElementById('terminal-output');

  function toggleTerminal() {
    if (!termDrawer) return;
    const isActive = termDrawer.classList.toggle('active');
    playTone(550, 'sine', 0.08);
    if (isActive) {
      termInput.focus();
      termDrawer.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }

  if (termToggleBtn) termToggleBtn.addEventListener('click', toggleTerminal);
  if (termCloseBtn) termCloseBtn.addEventListener('click', () => termDrawer.classList.remove('active'));

  // Terminal commands dictionary
  const commands = {
    help: () => `
Available commands:
• <span class="term-accent">resume</span>         : Open Sudhir's verified resume on Google Drive
• <span class="term-accent">skills</span>         : Technical capabilities & stack
• <span class="term-accent">projects</span>       : Production full-stack apps (CivicPulse, SecureShare, NGO)
• <span class="term-accent">experience</span>     : 2 Internships (Infosys Springboard & KodNest)
• <span class="term-accent">education</span>      : B.Tech in CSE (7.74 CGPA) & coursework
• <span class="term-accent">certifications</span> : Verified credentials (KodNest, Infosys)
• <span class="term-accent">contact</span>        : Email, phone, location & profiles
• <span class="term-accent">hire</span>           : Availability status & why to hire Sudhir
• <span class="term-accent">theme [color]</span>  : Switch theme (violet, cyan, emerald)
• <span class="term-accent">clear</span>          : Clear terminal screen
    `,
    resume: () => {
      window.open('https://drive.google.com/file/d/1osNqcXY--9snP4VKSPOhb7WW_usSsaVd/view?usp=sharing', '_blank');
      return `<span class="term-success">✓ Opened verified resume on Google Drive!</span><br><a href="https://drive.google.com/file/d/1osNqcXY--9snP4VKSPOhb7WW_usSsaVd/view?usp=sharing" target="_blank" style="color:var(--cyan);text-decoration:underline;">Click here if popup was blocked</a>`;
    },
    skills: () => `
<span class="term-accent">Languages:</span> Java (Core & Advanced), Python, SQL, JavaScript
<span class="term-accent">Backend:</span> Spring Boot 3, Spring Security, Spring Data JPA, Hibernate, RESTful APIs, JDBC, MVC Architecture
<span class="term-accent">Databases:</span> MySQL, Relational SQL, RDBMS Normalization, Indexing
<span class="term-accent">Frontend:</span> React.js, Vite, HTML5, CSS3, CSS Grid, JavaScript (ES6+)
<span class="term-accent">Tools & DevOps:</span> Docker, Linux, Git, GitHub, Jira, Maven, Postman, Render, Aiven MySQL
    `,
    projects: () => `
<span class="term-accent">1. CivicPulse Nexus (Infosys Virtual Internship 7.0 Flagship):</span>
   • Municipal governance & grievance redressal platform with 5-tier RBAC.
   • SLA & MTTR tracking at 94% benchmark. Live: https://civicpulse-portal.onrender.com/
   • Stack: Spring Boot, React, Vite, MySQL, Docker, Render.

<span class="term-accent">2. Military Asset Management System (MAMS):</span>
   • Defense logistics, procurement ledger & armory tracking with military clearance RBAC.
   • Chain-of-custody movement audit trail & preventative equipment maintenance schedules.
   • Live: https://mams-frontend-wwlq.onrender.com/
   • Stack: Java, Spring Boot, Spring Security, JWT, MySQL, React, Vite, Render.

<span class="term-accent">3. SecureShare (Live Production App):</span>
   • Zero-knowledge file sharing with public Quick Share & restricted email-authorized Secure Share.
   • Single download gate with 4-way server-side validation. Live: https://secureshare-frontend.onrender.com

<span class="term-accent">4. NGO Volunteer Collaboration Portal:</span>
   • Volunteer management with JWT RBAC and normalized database optimizing query performance.
    `,
    experience: () => `
<span class="term-accent">1. Virtual Intern — Infosys Springboard Virtual Internship 7.0 (Remote)</span>
   [Aug 2026 – Oct 2026]
   • Developed CivicPulse Nexus municipal platform with 5 user roles & SLA monitoring.
   • Containerized with Docker and deployed on Render with Aiven Cloud MySQL.

<span class="term-accent">2. Full Stack Web Development Intern — KodNest Technology (Bangalore)</span>
   [Aug 2025 – May 2026]
   • 9-month hands-on full-stack development internship.
   • Engineered RESTful APIs with Spring Boot, Hibernate, and MySQL; secured via JWT.
   • Built responsive React.js interfaces with CSS Grid.
    `,
    education: () => `
<span class="term-accent">Bachelor of Technology (B.Tech) — Computer Science & Engineering</span>
Technocrats Institute of Technology & Science, Bhopal | 2021 – 2025 | CGPA: 7.74/10
Core: DSA, OOP, DBMS, Multithreading, Computer Networks, Operating Systems & Linux.
    `,
    certifications: () => `
<span class="term-success">✓ Full Stack Java Development</span> — KodNest Technology (2026)
<span class="term-success">✓ Java Programming Fundamentals</span> — Infosys Springboard
<span class="term-success">✓ Data Structures and Algorithms using Java</span> — Infosys Springboard
    `,
    contact: () => `
<span class="term-accent">Email:</span> sudhirkumar7762020308@gmail.com
<span class="term-accent">Phone:</span> +91-7762020308 (WhatsApp enabled)
<span class="term-accent">Location:</span> Bangalore, India (Open to Relocate PAN India & Remote)
<span class="term-accent">LinkedIn:</span> https://www.linkedin.com/in/sudhir-kumar-dev
<span class="term-accent">GitHub:</span> https://github.com/sudhirkr2003
    `,
    hire: () => `
<span class="term-success">★ READY TO JOIN IMMEDIATELY ★</span>
• Proven track record across two real internships (KodNest & Infosys Springboard).
• Enterprise mastery in Spring Boot, Spring Security, JWT authentication, and MySQL optimization.
• Experienced in Agile sprints, peer code reviews, Docker deployments, and Git workflows.
• Reach out directly: <span class="term-accent">sudhirkumar7762020308@gmail.com</span> / <span class="term-accent">+91-7762020308</span>
    `
  };

  function executeCommand(rawCmd) {
    const trimmed = rawCmd.trim();
    if (!trimmed) return;

    playTone(600, 'sine', 0.04);

    // Print command line
    const userLine = document.createElement('div');
    userLine.className = 'term-line';
    userLine.innerHTML = `<span class="term-prompt">sudhir@dev:~$</span> <span class="term-input-cmd">${trimmed}</span>`;
    termOutput.appendChild(userLine);

    const parts = trimmed.split(' ');
    const cmd = parts[0].toLowerCase();
    const arg = parts[1] ? parts[1].toLowerCase() : '';

    if (cmd === 'clear') {
      termOutput.innerHTML = '';
      return;
    }

    if (cmd === 'theme') {
      if (['violet', 'cyan', 'emerald'].includes(arg)) {
        document.body.setAttribute('data-theme', arg);
        localStorage.setItem('sudhir-theme', arg);
        const resLine = document.createElement('div');
        resLine.className = 'term-line';
        resLine.innerHTML = `<span class="term-success">Switched theme accent to ${arg.toUpperCase()}!</span>`;
        termOutput.appendChild(resLine);
      } else {
        const resLine = document.createElement('div');
        resLine.className = 'term-line';
        resLine.innerHTML = `<span class="term-accent">Usage: theme [violet | cyan | emerald]</span>`;
        termOutput.appendChild(resLine);
      }
      termOutput.scrollTop = termOutput.scrollHeight;
      return;
    }

    const resLine = document.createElement('div');
    resLine.className = 'term-line';

    if (commands[cmd]) {
      resLine.innerHTML = commands[cmd]();
    } else {
      resLine.innerHTML = `zsh: command not found: <span class="term-accent">${cmd}</span>. Type <span class="term-accent">'help'</span> for available commands.`;
    }

    termOutput.appendChild(resLine);
    termOutput.scrollTop = termOutput.scrollHeight;
  }

  if (termForm) {
    termForm.addEventListener('submit', (e) => {
      e.preventDefault();
      executeCommand(termInput.value);
      termInput.value = '';
    });
  }

  document.querySelectorAll('.chip-cmd').forEach(chip => {
    chip.addEventListener('click', () => {
      const cmd = chip.getAttribute('data-cmd');
      executeCommand(cmd);
      termInput.focus();
    });
  });

  // ==========================================
  // 10. SYSTEM ARCHITECTURE VISUALIZER DATA
  // ==========================================
  const archLayers = {
    client: {
      badge: 'LAYER 01',
      title: 'Client-Side Architecture (React.js, Vite & CSS Grid)',
      desc: 'I architect component-driven frontends using React.js and Vite with functional components, custom hooks, and Axios interceptors for automated JWT token attachment and expiration handling. Responsive layouts designed with CSS Grid and Flexbox for fluid multi-device experiences.',
      specs: ['Axios Interceptors', 'Token Storage Guard', 'CSS Grid Layouts', 'Dynamic Error Boundary']
    },
    security: {
      badge: 'LAYER 02',
      title: 'Spring Security Filter Chain & Stateless JWT (5-Tier RBAC)',
      desc: 'Configured stateless security pipelines intercepting incoming HTTP requests to validate cryptographically signed JWT tokens. Implemented 5-tier role-based access control (Municipal Admin, Department Head, Compliance Auditor, Field Officer, Citizen) in CivicPulse Nexus with BCrypt password encryption.',
      specs: ['OncePerRequestFilter', 'JWT Token Provider', 'BCrypt Password Hashing', 'CORS / CSRF Policies']
    },
    controller: {
      badge: 'LAYER 03',
      title: 'RESTful Controllers & Request DTO Validation',
      desc: 'Structured REST APIs according to strict HTTP verb standards (GET, POST, PUT, DELETE). Employed Jakarta Bean Validation (@Valid, @NotNull) on incoming DTOs and engineered centralized global exception handlers (@ControllerAdvice) returning standardized JSON payloads.',
      specs: ['@RestController', 'Global Exception Handling', 'DTO Serialization', 'HTTP Status Uniformity']
    },
    service: {
      badge: 'LAYER 04',
      title: 'Business Services & Transaction Management',
      desc: 'Isolated business rules within injectable service classes (@Service) with declarative transaction boundaries (@Transactional) and DTO mappings for robust, maintainable backend architecture.',
      specs: ['@Service Layer', '@Transactional Safety', 'DTO Mappings', 'Separation of Concerns']
    },
    database: {
      badge: 'LAYER 05',
      title: 'Persistence Layer (Hibernate, Spring Data JPA, MySQL & Aiven Cloud)',
      desc: 'Relational schema design normalized to 3NF, composite indexing, and Hibernate ORM query optimization. Connected securely via SSL to managed Aiven Cloud MySQL and containerized with Docker on Render.',
      specs: ['Spring Data JPA', 'MySQL Composite Indexes', 'Aiven Cloud SSL', 'Docker Containerized']
    }
  };

  const archNodes = document.querySelectorAll('.arch-node');
  const archBadge = document.getElementById('arch-badge');
  const archTitle = document.getElementById('arch-title');
  const archDesc = document.getElementById('arch-desc');
  const archSpecs = document.getElementById('arch-specs');

  archNodes.forEach(node => {
    node.addEventListener('click', () => {
      archNodes.forEach(n => n.classList.remove('active'));
      node.classList.add('active');

      const layerKey = node.getAttribute('data-layer');
      const data = archLayers[layerKey];
      if (data) {
        playTone(620, 'sine', 0.06);
        archBadge.textContent = data.badge;
        archTitle.textContent = data.title;
        archDesc.textContent = data.desc;
        archSpecs.innerHTML = data.specs.map(s => `<span class="spec-chip">${s}</span>`).join('');
      }
    });
  });

  // ==========================================
  // 11. FILTERING: SKILLS & PROJECTS
  // ==========================================
  // Skills Filter
  const skillTabs = document.querySelectorAll('.filter-tab');
  const skillCards = document.querySelectorAll('.skill-card');

  skillTabs.forEach(tab => {
    tab.addEventListener('click', () => {
      skillTabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      const filter = tab.getAttribute('data-filter');
      playTone(500, 'sine', 0.05);

      skillCards.forEach(card => {
        const cat = card.getAttribute('data-category');
        if (filter === 'all' || cat === filter) {
          card.style.display = 'block';
        } else {
          card.style.display = 'none';
        }
      });
    });
  });

  // Projects Filter
  const projTabs = document.querySelectorAll('.proj-filter');
  const projCards = document.querySelectorAll('.project-card');

  projTabs.forEach(tab => {
    tab.addEventListener('click', () => {
      projTabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      const filter = tab.getAttribute('data-pfilter');
      playTone(500, 'sine', 0.05);

      projCards.forEach(card => {
        const type = card.getAttribute('data-type');
        if (filter === 'all' || type === filter) {
          card.style.display = 'flex';
        } else {
          card.style.display = 'none';
        }
      });
    });
  });

  // Project Highlights Expand / Collapse Toggle
  const togglePointsBtns = document.querySelectorAll('.btn-toggle-points');
  togglePointsBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const card = btn.closest('.project-card');
      if (!card) return;
      const isExpanded = card.classList.toggle('expanded');
      btn.setAttribute('aria-expanded', isExpanded);
      const textSpan = btn.querySelector('.toggle-text');
      if (textSpan) {
        textSpan.textContent = isExpanded ? 'Hide Highlights' : 'Highlights';
      }
      playTone(isExpanded ? 580 : 480, 'sine', 0.05);
    });
  });

  // ==========================================
  // 12. MODAL CONTROLLERS (RESUME & ARCHITECTURE)
  // ==========================================
  const resumeModal = document.getElementById('resume-modal');
  const openResumeBtn = document.getElementById('open-resume-btn');
  const closeResumeBtn = document.getElementById('resume-close-btn');
  const printResumeBtn = document.getElementById('print-resume-btn');

  function openModal(modal) {
    if (!modal) return;
    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
    playTone(600, 'sine', 0.08);
  }

  function closeModal(modal) {
    if (!modal) return;
    modal.classList.remove('active');
    document.body.style.overflow = '';
  }

  if (openResumeBtn && resumeModal) {
    openResumeBtn.addEventListener('click', () => openModal(resumeModal));
  }
  if (closeResumeBtn && resumeModal) {
    closeResumeBtn.addEventListener('click', () => closeModal(resumeModal));
  }
  if (printResumeBtn) {
    printResumeBtn.addEventListener('click', () => {
      window.print();
    });
  }

  // Project Architecture Modals
  document.querySelectorAll('.open-modal-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const modalId = btn.getAttribute('data-modal');
      const modal = document.getElementById(modalId);
      if (modal) openModal(modal);
    });
  });

  document.querySelectorAll('.modal-overlay').forEach(overlay => {
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) {
        closeModal(overlay);
      }
    });

    const closeBtn = overlay.querySelector('.modal-close-btn');
    if (closeBtn) {
      closeBtn.addEventListener('click', () => closeModal(overlay));
    }
  });

  // ==========================================
  // 13. CONTACT FORM HANDLER
  // ==========================================
  const contactForm = document.getElementById('contact-form');
  const formSuccess = document.getElementById('form-success');
  const formError = document.getElementById('form-error');
  const formSubmitBtn = document.getElementById('form-submit-btn');

  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();

      const name = document.getElementById('f-name').value.trim();
      const email = document.getElementById('f-email').value.trim();
      const subject = document.getElementById('f-subject').value;
      const company = document.getElementById('f-company').value.trim();
      const message = document.getElementById('f-message').value.trim();

      if (!name || !email || !subject || !message) {
        formError.classList.remove('hidden');
        formSuccess.classList.add('hidden');
        showToast('❌ Please fill all required fields');
        playTone(350, 'sawtooth', 0.1, 0.05);
        return;
      }

      formError.classList.add('hidden');
      formSubmitBtn.disabled = true;
      document.getElementById('btn-text').textContent = 'Opening Mail Client...';

      // Pre-fill mailto link
      const bodyText = `Hi Sudhir,\n\nMy name is ${name}${company ? ' from ' + company : ''}.\n\n${message}\n\nBest regards,\n${name}\n${email}`;
      const mailtoUrl = `mailto:sudhirkumar7762020308@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(bodyText)}`;

      window.location.href = mailtoUrl;

      setTimeout(() => {
        formSuccess.classList.remove('hidden');
        formSubmitBtn.disabled = false;
        document.getElementById('btn-text').textContent = 'Send Message Now';
        contactForm.reset();
        showToast('✅ Email application triggered!');
        playTone(750, 'triangle', 0.12, 0.06);
      }, 800);
    });
  }

  // ==========================================
  // 14. GLOBAL KEYBOARD SHORTCUTS
  // ==========================================
  document.addEventListener('keydown', (e) => {
    // If typing in input or textarea, ignore shortcuts
    if (['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement.tagName)) {
      if (e.key === 'Escape') {
        document.activeElement.blur();
      }
      return;
    }

    if (e.key === 't' || e.key === 'T') {
      e.preventDefault();
      toggleTerminal();
    } else if (e.key === 'r' || e.key === 'R') {
      e.preventDefault();
      if (resumeModal) openModal(resumeModal);
    } else if (e.key === 'Escape') {
      document.querySelectorAll('.modal-overlay.active').forEach(m => closeModal(m));
      if (termDrawer) termDrawer.classList.remove('active');
    }
  });

  // ==========================================
  // 15. INTERACTIVE HERO AVATAR & RECRUITER CONTROLS
  // ==========================================
  const btnViewCode = document.getElementById('btn-view-code');
  const btnViewRecruiter = document.getElementById('btn-view-recruiter');
  const liveCodeBox = document.getElementById('live-code-snippet-box');
  const recruiterBox = document.getElementById('recruiter-quick-card');
  const avatarRing = document.getElementById('avatar-ring-container');
  const rqViewResumeBtn = document.getElementById('rq-view-resume');

  function setHeroView(view) {
    if (view === 'recruiter') {
      btnViewRecruiter.classList.add('active');
      btnViewCode.classList.remove('active');
      recruiterBox.classList.remove('hidden');
      liveCodeBox.classList.add('hidden');
      playTone(650, 'sine', 0.06);
    } else {
      btnViewCode.classList.add('active');
      btnViewRecruiter.classList.remove('active');
      liveCodeBox.classList.remove('hidden');
      recruiterBox.classList.add('hidden');
      playTone(550, 'sine', 0.06);
    }
  }

  if (btnViewCode && btnViewRecruiter) {
    btnViewCode.addEventListener('click', () => setHeroView('code'));
    btnViewRecruiter.addEventListener('click', () => setHeroView('recruiter'));
  }

  if (avatarRing) {
    avatarRing.addEventListener('click', () => {
      // Toggle between recruiter view and code view on avatar click
      if (recruiterBox.classList.contains('hidden')) {
        setHeroView('recruiter');
        showToast('⚡ Opened Recruiter Quick Snapshot');
      } else {
        setHeroView('code');
        showToast('💻 Opened Live Code Preview');
      }
    });
  }

  // Direct resume link opens Google Drive in new tab directly

  // Interactive Live Code Snippet Tabs
  const codeTabs = document.querySelectorAll('.code-tab');
  const codePanels = document.querySelectorAll('.code-panel');

  codeTabs.forEach(tab => {
    tab.addEventListener('click', () => {
      codeTabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      const targetFile = tab.getAttribute('data-file');

      codePanels.forEach(panel => {
        if (panel.id === `code-${targetFile}`) {
          panel.classList.add('active');
        } else {
          panel.classList.remove('active');
        }
      });
      playTone(700, 'sine', 0.04);
    });
  });

  // 3D Card Tilt Effect on Mouse Move
  const profileCard = document.getElementById('profile-card');
  if (profileCard && window.innerWidth > 992) {
    profileCard.addEventListener('mousemove', (e) => {
      const rect = profileCard.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const centerX = rect.width / 2;
      const centerY = rect.height / 2;
      const rotateX = ((y - centerY) / centerY) * -8;
      const rotateY = ((x - centerX) / centerX) * 8;

      profileCard.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
    });

    profileCard.addEventListener('mouseleave', () => {
      profileCard.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg)';
    });
  }

  // Auto update footer year
  const currentYearEl = document.getElementById('current-year');
  if (currentYearEl) {
    currentYearEl.textContent = new Date().getFullYear();
  }

  console.log("%c🚀 Sudhir Kumar's Portfolio Loaded", "color: #8b5cf6; font-size: 14px; font-weight: bold;");
});
