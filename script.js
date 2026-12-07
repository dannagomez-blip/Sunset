/* ==========================================================
   SUN SET STUDIOS — SCRIPT DINÁMICO ATARDECER
   ========================================================== */

if ('scrollRestoration' in history) { history.scrollRestoration = 'manual'; }
window.scrollTo(0, 0);

document.addEventListener('DOMContentLoaded', () => {

  window.scrollTo(0, 0);

  const preloader = document.getElementById('ss-preloader');
  const preloaderVideo = document.getElementById('ss-preloader-video');
  const skipBtn = document.getElementById('ss-skip-preloader');
  const fallbackBtn = document.getElementById('ss-fallback-btn');
  const navbar = document.querySelector('.ss-navbar');
  const heroContainer = document.querySelector('.ss-hero-container');
  const bodyEl = document.body;

  let preloaderDismissed = false;

  function dismissPreloader() {
    if (preloaderDismissed) return;
    preloaderDismissed = true;

    if (!preloader) return;

    preloader.classList.add('ss-preloader-slide-up');

    setTimeout(() => {
      preloader.style.display = 'none';
      if (preloader.parentNode) {
        preloader.parentNode.removeChild(preloader);
      }

      bodyEl.classList.remove('ss-loading');

      if (navbar) {
        navbar.classList.add('ss-navbar-visible');
      }

      if (heroContainer) {
        heroContainer.classList.add('ss-hero-revealed');
      }
    }, 1100);
  }

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (prefersReducedMotion) {
    if (preloader) preloader.style.display = 'none';
    bodyEl.classList.remove('ss-loading');
    if (navbar) navbar.classList.add('ss-navbar-visible');
    if (heroContainer) heroContainer.classList.add('ss-hero-revealed');
  } else {
    if (preloaderVideo) {
      preloaderVideo.currentTime = 0;
      preloaderVideo.addEventListener('ended', dismissPreloader);

      const playPromise = preloaderVideo.play();
      if (playPromise !== undefined) {
        playPromise.catch(() => {
          if (fallbackBtn) fallbackBtn.style.display = 'block';
        });
      }

      preloaderVideo.addEventListener('error', () => {
        if (fallbackBtn) fallbackBtn.style.display = 'block';
      });
    }

    if (skipBtn) {
      skipBtn.addEventListener('click', dismissPreloader);
    }

    if (fallbackBtn) {
      fallbackBtn.addEventListener('click', dismissPreloader);
    }

    setTimeout(() => {
      dismissPreloader();
    }, 14000);
  }

  window.addEventListener('load', () => {
    window.scrollTo(0, 0);
  });

  window.addEventListener('pageshow', (event) => {
    if (event.persisted) {
      window.location.reload();
    }
  });

  const skyGradient = document.querySelector('.ss-sky-gradient');
  const sunContainer = document.querySelector('.ss-sun-container');
  const starsContainer = document.querySelector('.ss-stars-container');

  if (skyGradient) {
    let ticking = false;

    window.addEventListener('scroll', () => {
      const scrollY = window.pageYOffset;
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      const progress = Math.min(1, Math.max(0, scrollY / (maxScroll || 1)));

      if (!ticking) {
        window.requestAnimationFrame(() => {
          if (sunContainer) {
            const sunOpacity = Math.max(0, 1 - scrollY / (window.innerHeight * 0.7));
            sunContainer.style.transform = `translate(-50%, ${scrollY * 0.18}px)`;
            sunContainer.style.opacity = sunOpacity;
            sunContainer.style.visibility = sunOpacity === 0 ? 'hidden' : 'visible';
          }

          if (starsContainer) {
            starsContainer.style.opacity = progress > 0.55 ? (0.25 + (progress - 0.55) * 1.6) : 0.25;
          }

          ticking = false;
        });
        ticking = true;
      }
    }, { passive: true });
  }

  const revealElements = document.querySelectorAll('.ss-reveal:not(.ss-member-row)');
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('active');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  revealElements.forEach(el => revealObserver.observe(el));

  const memberRows = document.querySelectorAll('.ss-member-row');
  const memberRowObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('active');
      } else {
        entry.target.classList.remove('active');
      }
    });
  }, {
    threshold: 0.15,
    rootMargin: '-8% 0px -8% 0px'
  });

  memberRows.forEach(row => memberRowObserver.observe(row));

  const menuToggle = document.getElementById('ss-menu-toggle');
  const drawerLinks = document.querySelectorAll('.ss-drawer-links a');

  drawerLinks.forEach(link => {
    link.addEventListener('click', () => {
      if (menuToggle) {
        menuToggle.checked = false;
        menuToggle.setAttribute('aria-expanded', 'false');
      }
    });
  });

  if (menuToggle) {
    menuToggle.addEventListener('change', () => {
      menuToggle.setAttribute('aria-expanded', menuToggle.checked);
    });
  }

  /* VISOR DE CÁMARA — Lógica de temporizador */
  if (!prefersReducedMotion) {
    bodyEl.classList.add('ss-spot-ready');

    const teamSection = document.getElementById('ss-equipo');

    const dotsContainer = document.createElement('div');
    dotsContainer.className = 'ss-team-dots';
    memberRows.forEach((_, idx) => {
      const dot = document.createElement('button');
      dot.type = 'button';
      dot.className = 'ss-team-dot';
      dot.setAttribute('aria-label', `Ir al miembro 0${idx + 1}`);
      dot.addEventListener('click', () => {
        memberRows[idx].scrollIntoView({ behavior: 'smooth', block: 'center' });
      });
      dotsContainer.appendChild(dot);
    });
    if (teamSection) {
      teamSection.appendChild(dotsContainer);
    }
    const teamDots = dotsContainer.querySelectorAll('.ss-team-dot');

    let activeTimer = null;

    const spotObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          memberRows.forEach(row => {
            row.classList.remove('ss-lit');
            const timeEl = row.querySelector('.ss-vf-time');
            if (timeEl) timeEl.textContent = '00:00:00';
          });
          
          entry.target.classList.add('ss-lit');

          const index = Array.from(memberRows).indexOf(entry.target);
          teamDots.forEach((dot, dIdx) => {
            if (dIdx === index) {
              dot.classList.add('active');
            } else {
              dot.classList.remove('active');
            }
          });

          if (activeTimer) {
            clearInterval(activeTimer);
            activeTimer = null;
          }

          const timeDisplay = entry.target.querySelector('.ss-vf-time');
          if (timeDisplay) {
            let totalSeconds = 0;
            timeDisplay.textContent = '00:00:00';

            activeTimer = setInterval(() => {
              totalSeconds++;
              const hrs = String(Math.floor(totalSeconds / 3600)).padStart(2, '0');
              const mins = String(Math.floor((totalSeconds % 3600) / 60)).padStart(2, '0');
              const secs = String(totalSeconds % 60).padStart(2, '0');
              timeTime.textContent = `${hrs}:${mins}:${secs}`;
            }, 1000);
          }
        }
      });
    }, {
      root: null,
      rootMargin: '-40% 0px -40% 0px',
      threshold: 0
    });

    memberRows.forEach(row => spotObserver.observe(row));

    if (teamSection) {
      const teamVisibilityObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            dotsContainer.classList.add('ss-visible');
          } else {
            dotsContainer.classList.remove('ss-visible');
          }
        });
      }, {
        threshold: 0.05
      });
      teamVisibilityObserver.observe(teamSection);
    }
  }

  /* ==========================================================
     REPRODUCCIÓN AUTOMÁTICA DE VIDEOS EN TIRA DE PELÍCULA
     ========================================================== */
  const stripVideos = document.querySelectorAll('.ss-filmstrip-track video');
  function playStripVideos() {
    stripVideos.forEach((vid) => {
      vid.muted = true;
      vid.playsInline = true;
      const promise = vid.play();
      if (promise && typeof promise.catch === 'function') {
        promise.catch(() => {});
      }
    });
  }
  playStripVideos();
  window.addEventListener('load', playStripVideos, { once: true });
  document.addEventListener('pointerdown', playStripVideos, { once: true });

  /* ==========================================================
     LIGHTBOX Y DATOS DE LOS FOTOGRAMAS DE LA TIRA DE PELÍCULA
     ========================================================== */
  const teamMembersData = {};
  memberRows.forEach(row => {
    const name = row.getAttribute('data-member-name');
    if (name) {
      teamMembersData[name] = {
        name: name,
        cargo: row.getAttribute('data-member-cargo'),
        motto: row.getAttribute('data-member-motto'),
        desc: row.getAttribute('data-member-desc'),
        skills: JSON.parse(row.getAttribute('data-member-skills') || '[]')
      };
    }
  });

  const uniqueFramesData = [
    {
      type: 'group',
      label: 'CUADRO 01',
      imgSrc: 'IMG/grupo 2.jpg',
      alt: 'Equipo Sun Set Studios de pie',
      title: 'EQUIPO',
      cargo: 'FOTO DE GRUPO',
      motto: '&ldquo;Todo el equipo, una sola visión.&rdquo;',
      desc: 'Todo el equipo, una sola visión.',
      names: ['Samara Pinzón', 'Danna Gomez', 'Dulce Burgos', 'David Forero', 'Valentina Cruz']
    },
    {
      type: 'portrait',
      label: 'CUADRO 02',
      imgSrc: 'IMG/sam 1.jpg',
      alt: 'Samara Pinzón',
      memberKey: 'Samara Pinzón'
    },
    {
      type: 'portrait',
      label: 'CUADRO 03',
      imgSrc: 'IMG/danna 1.jpg',
      alt: 'Danna Gomez',
      memberKey: 'Danna Gomez'
    },
    {
      type: 'group',
      label: 'CUADRO 04',
      imgSrc: 'IMG/grupo 1.jpg',
      alt: 'Equipo Sun Set Studios sentado',
      title: 'EQUIPO',
      cargo: 'FOTO DE GRUPO',
      motto: '&ldquo;Todo el equipo, una sola visión.&rdquo;',
      desc: 'Todo el equipo, una sola visión.',
      names: ['Samara Pinzón', 'Danna Gomez', 'Dulce Burgos', 'David Forero', 'Valentina Cruz']
    },
    {
      type: 'portrait',
      label: 'CUADRO 05',
      imgSrc: 'IMG/dulce 1.jpg',
      alt: 'Dulce Burgos',
      memberKey: 'Dulce Burgos'
    },
    {
      type: 'portrait',
      label: 'CUADRO 06',
      imgSrc: 'IMG/david 1.png',
      alt: 'David Forero',
      memberKey: 'David Forero'
    },
    {
      type: 'video',
      label: 'CUADRO 07',
      videoSrc: 'VID/Detras de camaras 1.mp4',
      alt: 'Clip Detrás de Cámaras',
      title: 'PROCESO EN RODAJE',
      cargo: 'DETRÁS DE CÁMARAS',
      motto: '&ldquo;La magia del rodaje en movimiento.&rdquo;',
      desc: 'Detrás de cámaras de las sesiones de producción y rodaje del equipo de Sun Set Studios.',
      names: ['Sun Set Studios']
    }
  ];

  const lightbox = document.createElement('div');
  lightbox.className = 'ss-lightbox';
  lightbox.setAttribute('role', 'dialog');
  lightbox.setAttribute('aria-modal', 'true');
  lightbox.setAttribute('aria-label', 'Foto ampliada');

  lightbox.innerHTML = `
    <div class="ss-lightbox-content">
      <button type="button" class="ss-lightbox-close" aria-label="Cerrar visor">×</button>
      <button type="button" class="ss-lightbox-nav ss-lightbox-prev" aria-label="Foto anterior">‹</button>
      <button type="button" class="ss-lightbox-nav ss-lightbox-next" aria-label="Foto siguiente">›</button>
      <div class="ss-lightbox-media" id="ss-lb-media-container">
        <img src="" alt="" id="ss-lb-img">
      </div>
      <div class="ss-lightbox-info">
        <span class="ss-lightbox-badge" id="ss-lb-badge">CUADRO 01</span>
        <h3 class="ss-lightbox-title" id="ss-lb-title">Nombre</h3>
        <div class="ss-lightbox-cargo" id="ss-lb-cargo">Cargo</div>
        <p class="ss-lightbox-motto" id="ss-lb-motto">Lema</p>
        <p class="ss-lightbox-desc" id="ss-lb-desc">Descripción</p>
        <div class="ss-lightbox-skills" id="ss-lb-skills"></div>
      </div>
    </div>
  `;
  document.body.appendChild(lightbox);

  const lbMediaContainer = lightbox.querySelector('#ss-lb-media-container');
  const lbBadge = lightbox.querySelector('#ss-lb-badge');
  const lbTitle = lightbox.querySelector('#ss-lb-title');
  const lbCargo = lightbox.querySelector('#ss-lb-cargo');
  const lbMotto = lightbox.querySelector('#ss-lb-motto');
  const lbDesc = lightbox.querySelector('#ss-lb-desc');
  const lbSkills = lightbox.querySelector('#ss-lb-skills');
  const lbCloseBtn = lightbox.querySelector('.ss-lightbox-close');
  const lbPrevBtn = lightbox.querySelector('.ss-lightbox-prev');
  const lbNextBtn = lightbox.querySelector('.ss-lightbox-next');

  let currentLightboxIndex = 0;
  let lastFocusedElement = null;
  let scrollPositionBeforeOpen = 0;

  function openLightbox(index) {
    currentLightboxIndex = ((index % uniqueFramesData.length) + uniqueFramesData.length) % uniqueFramesData.length;
    const data = uniqueFramesData[currentLightboxIndex];

    if (data.type === 'video') {
      lbMediaContainer.innerHTML = `<video src="${data.videoSrc}" autoplay muted loop playsinline controls style="width:100%;height:100%;object-fit:cover;"></video>`;
    } else {
      lbMediaContainer.innerHTML = `<img src="${data.imgSrc}" alt="${data.alt}" id="ss-lb-img" style="width:100%;height:100%;object-fit:cover;">`;
    }

    lbBadge.textContent = data.label;

    if (data.type === 'group' || data.type === 'video') {
      lbTitle.textContent = data.title;
      lbCargo.textContent = data.cargo;
      lbMotto.innerHTML = data.motto;
      lbDesc.textContent = data.desc;
      lbSkills.innerHTML = data.names.map(name => `<span>${name}</span>`).join('');
    } else {
      const member = teamMembersData[data.memberKey];
      if (member) {
        lbTitle.textContent = member.name;
        lbCargo.textContent = member.cargo;
        lbMotto.innerHTML = member.motto;
        lbDesc.textContent = member.desc;
        lbSkills.innerHTML = member.skills.map(skill => `<span>${skill}</span>`).join('');
      }
    }

    lastFocusedElement = document.activeElement;
    scrollPositionBeforeOpen = window.pageYOffset;

    bodyEl.style.position = 'fixed';
    bodyEl.style.top = `-${scrollPositionBeforeOpen}px`;
    bodyEl.style.width = '100%';
    bodyEl.classList.add('ss-lightbox-open');

    lightbox.classList.add('active');
    setTimeout(() => {
      lbCloseBtn.focus();
    }, 100);
  }

  function closeLightbox() {
    lightbox.classList.remove('active');

    bodyEl.style.position = '';
    bodyEl.style.top = '';
    bodyEl.style.width = '';
    window.scrollTo({ top: scrollPositionBeforeOpen, behavior: 'instant' });
    bodyEl.classList.remove('ss-lightbox-open');

    if (lastFocusedElement) {
      lastFocusedElement.focus();
    }
  }

  const allFrames = document.querySelectorAll('.ss-frame');
  allFrames.forEach((frame) => {
    frame.addEventListener('click', () => {
      const indexStr = frame.getAttribute('data-index');
      if (indexStr !== null) {
        openLightbox(parseInt(indexStr, 10));
      }
    });

    frame.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        const indexStr = frame.getAttribute('data-index');
        if (indexStr !== null) {
          openLightbox(parseInt(indexStr, 10));
        }
      }
    });
  });

  lbCloseBtn.addEventListener('click', closeLightbox);
  lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox) {
      closeLightbox();
    }
  });

  lbPrevBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    openLightbox(currentLightboxIndex - 1);
  });

  lbNextBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    openLightbox(currentLightboxIndex + 1);
  });

  document.addEventListener('keydown', (e) => {
    if (!lightbox.classList.contains('active')) return;
    if (e.key === 'Escape') {
      closeLightbox();
    } else if (e.key === 'ArrowLeft') {
      openLightbox(currentLightboxIndex - 1);
    } else if (e.key === 'ArrowRight') {
      openLightbox(currentLightboxIndex + 1);
    }
  });

  let touchStartX = 0;
  let touchEndX = 0;

  lightbox.addEventListener('touchstart', (e) => {
    touchStartX = e.changedTouches[0].screenX;
  }, { passive: true });

  lightbox.addEventListener('touchend', (e) => {
    touchEndX = e.changedTouches[0].screenX;
    handleSwipe();
  }, { passive: true });

  function handleSwipe() {
    const threshold = 50;
    if (touchEndX < touchStartX - threshold) {
      openLightbox(currentLightboxIndex + 1);
    }
    if (touchEndX > touchStartX - threshold && touchEndX > touchStartX + threshold) {
      openLightbox(currentLightboxIndex - 1);
    }
  }

  /* ==========================================================
     MANIFIESTO — CÁLCULO DE PROGRESO BASADO EN LA FRASE
     ========================================================== */
  const manifestoStatement = document.getElementById('ss-manifesto-statement');

  if (manifestoStatement) {
    const textOriginal = manifestoStatement.textContent;
    const wordsArray = textOriginal.split(' ');

    manifestoStatement.innerHTML = '';

    const goldKeywords = ['universos', 'narrativos', 'realidades', 'complejas'];
    const orangeKeywords = ['diseño,', 'interacción', 'empatía.'];

    wordsArray.forEach((word, idx) => {
      const span = document.createElement('span');
      span.className = 'ss-word';
      span.textContent = word + (idx < wordsArray.length - 1 ? ' ' : '');

      const cleanWord = word.toLowerCase().replace(/[^a-záéíóúñ]/g, '');

      if (goldKeywords.includes(cleanWord) || goldKeywords.some(k => cleanWord.includes(k))) {
        span.classList.add('ss-keyword-gold');
      } else if (orangeKeywords.includes(cleanWord) || orangeKeywords.some(k => cleanWord.includes(k))) {
        span.classList.add('ss-keyword-orange');
      }

      manifestoStatement.appendChild(span);
    });
  }

  const wordSpans = document.querySelectorAll('.ss-word');

  if (manifestoStatement && wordSpans.length > 0 && !prefersReducedMotion) {
    let manifestoTicking = false;

    window.addEventListener('scroll', () => {
      if (!manifestoTicking) {
        window.requestAnimationFrame(() => {
          const rect = manifestoStatement.getBoundingClientRect();
          const vh = window.innerHeight;

          const inicio = vh * 0.90;
          const fin = vh * 0.35;
          const progreso = (inicio - rect.top) / (inicio - fin);
          const clampedProgress = Math.min(1, Math.max(0, progreso));

          const totalWords = wordSpans.length;
          const activeCount = Math.ceil(clampedProgress * totalWords);

          wordSpans.forEach((span, index) => {
            if (index < activeCount) {
              span.classList.add('active');
            } else {
              span.classList.remove('active');
            }
          });

          manifestoTicking = false;
        });
        manifestoTicking = true;
      }
    }, { passive: true });
  } else if (prefersReducedMotion && wordSpans.length > 0) {
    wordSpans.forEach(span => span.classList.add('active'));
  }

});