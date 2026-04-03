// ArtiCasa — Main Application Entry Point

gsap.registerPlugin(ScrollTrigger);

// App State
const state = {
  isLoaded: false,
  lenis: null,
  particles: null
};

// Initialize App
async function initApp() {
  // 1. Setup I18n
  setLang('fr');
  
  // 2. Removed QR Code

  // 3. Preloader Sequence
  await runPreloader();

  // 4. Setup core
  state.lenis = initSmoothScroll();
  setupThreeJs();
  setupUI();
  
  // 5. Setup Animations
  setupAnimations();
}

// Preloader implementation
function runPreloader() {
  return new Promise((resolve) => {
    const preloader = document.getElementById('preloader');
    const bar = document.getElementById('preloaderBar');
    
    // Simulate loading process
    gsap.to(bar, {
      width: '100%',
      duration: 2.5,
      ease: 'power2.inOut',
      onStart: () => {
        // Start preloader sound if user had previously enabled audio, but since they can't before preloader, this is just for code structure
      },
      onComplete: () => {
        gsap.to(preloader, {
          opacity: 0,
          yPercent: -10,
          scale: 1.05,
          duration: 0.8,
          ease: 'power3.inOut',
          onComplete: () => {
            preloader.classList.add('hidden');
            state.isLoaded = true;
            document.getElementById('soundPrompt').classList.remove('hidden');
            resolve();
          }
        });
      }
    });

    // Start hydraulic press sound if audio context was somehow active
    // soundEngine.hydraulicPress(2.5);
  });
}

// Three.js Background
function setupThreeJs() {
  const canvas = document.getElementById('heroCanvas');
  if (canvas) {
    state.particles = new ParticleScene(canvas);
  }
}

// General UI bindings (Cursor, Nav, Lang, Sound)
function setupUI() {
  // Custom Cursor
  const cursor = document.getElementById('customCursor');
  if (cursor && window.innerWidth > 768) {
    window.addEventListener('mousemove', (e) => {
      gsap.to(cursor, {
        x: e.clientX,
        y: e.clientY,
        duration: 0.1,
        ease: 'power2.out'
      });
    });

    document.querySelectorAll('a, button, .navbar__dot').forEach(el => {
      el.addEventListener('mouseenter', () => cursor.classList.add('hovering'));
      el.addEventListener('mouseleave', () => cursor.classList.remove('hovering'));
    });
  }

  // Language Toggle
  const langBtn = document.getElementById('langToggle');
  if (langBtn) {
    langBtn.addEventListener('click', () => {
      toggleLang();
      // Re-trigger scroll instances as layout might change with RTL
      setTimeout(() => ScrollTrigger.refresh(), 100);
    });
  }

  // Sound Prompt & Toggle
  const soundPromptBtn = document.getElementById('soundPromptBtn');
  const soundPromptInfo = document.getElementById('soundPrompt');
  const soundToggleBtn = document.getElementById('soundToggle');

  const enableAudio = () => {
    soundEngine.enable();
    document.body.classList.add('sound-enabled');
    if (soundPromptInfo) soundPromptInfo.classList.add('hidden');
    soundEngine.machineryHum(4); // Play initial ambiance
  };

  const toggleSound = () => {
    const isEnabled = soundEngine.toggle();
    if (isEnabled) {
      document.body.classList.add('sound-enabled');
    } else {
      document.body.classList.remove('sound-enabled');
    }
  };

  if (soundPromptBtn) soundPromptBtn.addEventListener('click', enableAudio);
  if (soundToggleBtn) soundToggleBtn.addEventListener('click', toggleSound);

  // Nav dots
  document.querySelectorAll('.navbar__dot').forEach(dot => {
    dot.addEventListener('click', (e) => {
      const sectionId = e.target.getAttribute('data-section');
      const section = document.getElementById(sectionId);
      if (section) scrollTo(section);
    });
  });
}

// Main Animation Choreography
function setupAnimations() {
  // === 0. Global Setup ===
  // Update lenis on scroll trigger
  state.lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((time) => state.lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);

  // Watermark Animation
  gsap.to('#watermark img', {
    x: 'random(-10vw, 10vw, 5)',
    y: 'random(-10vh, 10vh, 5)',
    rotation: 'random(-15, 15)',
    scale: 'random(0.8, 1.2)',
    duration: 20,
    ease: 'sine.inOut',
    repeat: -1,
    yoyo: true,
    repeatRefresh: true
  });

  // Navbar reveal
  const navbar = document.getElementById('navbar');
  ScrollTrigger.create({
    start: 'top -100',
    end: 99999,
    onEnter: () => navbar.classList.remove('hidden'),
    onLeaveBack: () => navbar.classList.add('hidden')
  });

  // Global Scroll Progress
  gsap.to('#navProgressFill', {
    width: '100%',
    ease: 'none',
    scrollTrigger: {
      trigger: document.body,
      start: 'top top',
      end: 'bottom bottom',
      scrub: 0.3
    }
  });

  // Section Tracking for Nav Dots
  document.querySelectorAll('.section').forEach(section => {
    ScrollTrigger.create({
      trigger: section,
      start: 'top center',
      end: 'bottom center',
      onEnter: () => updateNavDot(section.id),
      onEnterBack: () => updateNavDot(section.id)
    });
  });

  function updateNavDot(id) {
    document.querySelectorAll('.navbar__dot').forEach(dot => dot.classList.remove('active'));
    const activeDot = document.querySelector(`.navbar__dot[data-section="${id}"]`);
    if (activeDot) activeDot.classList.add('active');
  }

  // === 1. Hero Sequence ===
  playHeroIntro();

  // Hero Exit (Parallax)
  gsap.to('.hero__image-wrapper', {
    yPercent: 30,
    ease: 'none',
    scrollTrigger: {
      trigger: '#hero',
      start: 'top top',
      end: 'bottom top',
      scrub: true
    }
  });

  // === 2. Vision Section ===
  gsap.utils.toArray('#vision .vision__card').forEach((card, i) => {
    gsap.to(card, {
      opacity: 1,
      y: 0,
      duration: 0.8,
      ease: 'power3.out',
      scrollTrigger: {
        trigger: card,
        start: 'top 85%',
        onEnter: () => {
          if (i === 0) soundEngine.concreteRumble(2);
        }
      }
    });
  });

  // === 3. Clé en Main Timeline ===
  setupCleTimeline();

  // === 4. Services ===
  gsap.utils.toArray('.services__panel').forEach((panel) => {
    const dir = panel.getAttribute('data-reveal') === 'left' ? -50 : 50;
    gsap.fromTo(panel, 
      { opacity: 0, x: dir },
      { 
        opacity: 1, 
        x: 0, 
        duration: 1, 
        ease: 'power3.out',
        scrollTrigger: {
          trigger: panel,
          start: 'top 80%',
          onEnter: () => soundEngine.drillWhir(1.5)
        }
      }
    );
  });

  // === 5. ConTech ===
  gsap.utils.toArray('#contech .contech__feature').forEach((feat, i) => {
    gsap.to(feat, {
      opacity: 1,
      y: 0,
      duration: 0.8,
      delay: i * 0.15,
      ease: 'back.out(1.2)',
      scrollTrigger: {
        trigger: '#contech .contech__features',
        start: 'top 80%',
        onEnter: () => {
          if (i === 0) soundEngine.weldingSparks();
        }
      }
    });
  });

  gsap.from('#contech .contech__portal', {
    y: 100,
    opacity: 0,
    duration: 1.2,
    ease: 'power4.out',
    scrollTrigger: {
      trigger: '#contech .contech__portal',
      start: 'top 90%'
    }
  });

  // === 6. TRE ===
  gsap.utils.toArray('#tre .tre__feature').forEach((feat, i) => {
    gsap.to(feat, {
      opacity: 1,
      y: 0,
      duration: 0.8,
      delay: i * 0.2,
      ease: 'power3.out',
      scrollTrigger: {
        trigger: '#tre .tre__features',
        start: 'top 85%',
        onEnter: () => {
          if (i === 0) soundEngine.craneTension(2);
        }
      }
    });
  });

  // === 7. Portfolio ===
  gsap.utils.toArray('#portfolio .portfolio__card').forEach((card, i) => {
    gsap.to(card, {
      opacity: 1,
      y: 0,
      duration: 0.8,
      ease: 'power3.out',
      scrollTrigger: {
        trigger: card,
        start: 'top 90%',
        onEnter: () => {
          // Play shutter sound randomly on some cards
          if (Math.random() > 0.5) soundEngine.cameraShutter();
        }
      }
    });
  });

  // === 8. Contact ===
  ScrollTrigger.create({
    trigger: '#contact',
    start: 'top 60%',
    onEnter: () => soundEngine.keyTurn()
  });

  gsap.from('#contact .contact__qr', {
    scale: 0.8,
    opacity: 0,
    duration: 1,
    ease: 'elastic.out(1, 0.5)',
    scrollTrigger: {
      trigger: '#contact',
      start: 'top 70%'
    }
  });

  // Section Transitions
  document.querySelectorAll('.section').forEach((section, i) => {
    if (i === 0) return; // skip hero
    ScrollTrigger.create({
      trigger: section,
      start: 'top bottom',
      onEnter: () => {
        if(Math.random() > 0.6) soundEngine.steelWhoosh();
      }
    });
  });
}

function playHeroIntro() {
  const tl = gsap.timeline({
    onStart: () => soundEngine.metalClang()
  });

  tl.to('.hero__grid-overlay', { opacity: 0.5, duration: 1.5, ease: 'power2.inOut' })
    .to('.hero__image-wrapper', { opacity: 1, scale: 1, duration: 2, ease: 'expo.out' }, '-=1')
    .to('.hero__title', { opacity: 1, y: 0, duration: 1, ease: 'power3.out' }, '-=1.5')
    .to('.hero__subtitle', { opacity: 1, duration: 1 }, '-=0.5')
    .to('.hero__subtitle-ar', { opacity: 1, duration: 1 }, '-=0.8')
    .to('.hero__scroll-indicator', { opacity: 1, duration: 1 }, '-=0.5');
}

function setupCleTimeline() {
  // Pinned timeline sequence
  const tl = gsap.timeline({
    scrollTrigger: {
      trigger: '#cle-en-main',
      start: 'top top',
      end: '+=200%', // Pin for 2 viewport heights
      pin: true,
      scrub: 0.5
    }
  });

  const phases = document.querySelectorAll('.cle__phase');
  const stepLength = 100 / (phases.length - 1);

  phases.forEach((phase, index) => {
    // Reveal phase
    tl.to(phase, { opacity: 1, y: 0, duration: 0.5 }, index > 0 ? '-=0.2' : 0);
    
    // Add active class and play sound at specific points
    tl.call(() => {
      // Logic for adding 'active' class based on scrub progress can be tricky with simple tl.call
      // Instead, we link it to the fill progress below
    }, null, index * 0.5);
  });

  // Progress Bar
  tl.to('#cleTimelineFill', {
    width: '100%',
    duration: phases.length * 0.5,
    ease: 'none',
    onUpdate: function() {
      const prog = this.progress() * 100;
      phases.forEach((phase, idx) => {
        const threshold = idx * stepLength - 5; // slight tolerance
        if (prog >= threshold) {
          if (!phase.classList.contains('active')) {
            phase.classList.add('active');
            soundEngine.ratchetClick();
          }
        } else {
          phase.classList.remove('active');
        }
      });
    }
  }, 0);
}

// Boot application
window.addEventListener('DOMContentLoaded', initApp);
