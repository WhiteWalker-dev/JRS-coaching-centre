/**
 * JRS Coaching Centre - Main JavaScript Functionality
 */

document.addEventListener('DOMContentLoaded', () => {
  // --- 1. Theme Management (Light / Dark Mode) ---
  const initTheme = () => {
    const themeToggleBtn = document.getElementById('theme-toggle');
    if (!themeToggleBtn) return;
    
    // Check local storage or system preference
    const savedTheme = localStorage.getItem('theme');
    const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    
    if (savedTheme === 'dark' || (!savedTheme && systemPrefersDark)) {
      document.body.classList.add('dark-mode');
    } else {
      document.body.classList.remove('dark-mode');
    }
    
    // Click event handler
    themeToggleBtn.addEventListener('click', () => {
      document.body.classList.toggle('dark-mode');
      const isDark = document.body.classList.contains('dark-mode');
      localStorage.setItem('theme', isDark ? 'dark' : 'light');
      
      // Update any visual indicators if necessary
      announceThemeChange(isDark);
    });
  };

  const announceThemeChange = (isDark) => {
    // Accessible announcement for screen readers
    let ann = document.getElementById('theme-announcement');
    if (!ann) {
      ann = document.createElement('div');
      ann.id = 'theme-announcement';
      ann.setAttribute('aria-live', 'polite');
      ann.style.position = 'absolute';
      ann.style.width = '1px';
      ann.style.height = '1px';
      ann.style.padding = '0';
      ann.style.overflow = 'hidden';
      ann.style.clip = 'rect(0, 0, 0, 0)';
      ann.style.border = '0';
      document.body.appendChild(ann);
    }
    ann.textContent = `Theme changed to ${isDark ? 'dark' : 'light'} mode.`;
  };

  // --- 2. Header & Scroll Effects ---
  const initHeaderScroll = () => {
    const header = document.querySelector('header');
    if (!header) return;
    
    const handleScroll = () => {
      if (window.scrollY > 50) {
        header.classList.add('scrolled');
      } else {
        header.classList.remove('scrolled');
      }
    };
    
    // Run initially and on scroll
    handleScroll();
    window.addEventListener('scroll', handleScroll);
  };

  // --- 3. Mobile Navigation Menu ---
  const initMobileNav = () => {
    const navToggle = document.getElementById('mobile-toggle');
    const navMenu = document.getElementById('nav-menu');
    if (!navToggle || !navMenu) return;
    
    // Clone navigation actions (buttons) into mobile menu for unified layout
    const navActions = document.querySelector('.nav-actions');
    if (navActions && !document.querySelector('.nav-menu-actions')) {
      const mobileActionsDiv = document.createElement('div');
      mobileActionsDiv.className = 'nav-menu-actions';
      mobileActionsDiv.innerHTML = navActions.innerHTML;
      
      // Modify IDs in cloned container to keep them unique
      const clonedToggle = mobileActionsDiv.querySelector('#theme-toggle');
      if (clonedToggle) {
        clonedToggle.id = 'theme-toggle-mobile';
        // Add click listener to cloned theme toggle as well
        clonedToggle.addEventListener('click', () => {
          document.body.classList.toggle('dark-mode');
          const isDark = document.body.classList.contains('dark-mode');
          localStorage.setItem('theme', isDark ? 'dark' : 'light');
        });
      }
      
      navMenu.appendChild(mobileActionsDiv);
    }

    navToggle.addEventListener('click', (e) => {
      e.stopPropagation();
      const isActive = navMenu.classList.toggle('active');
      navToggle.setAttribute('aria-expanded', isActive);
      
      // Toggle burger icon (hamburger / close icon)
      if (isActive) {
        navToggle.innerHTML = '&#x2715;'; // Close symbol (X)
      } else {
        navToggle.innerHTML = '&#x2630;'; // Hamburger symbol (≡)
      }
    });

    // Close menu when clicking outside
    document.addEventListener('click', (e) => {
      if (navMenu.classList.contains('active') && !navMenu.contains(e.target) && e.target !== navToggle) {
        navMenu.classList.remove('active');
        navToggle.setAttribute('aria-expanded', false);
        navToggle.innerHTML = '&#x2630;';
      }
    });
    
    // Close menu when clicking a link
    const navLinks = navMenu.querySelectorAll('.nav-link');
    navLinks.forEach(link => {
      link.addEventListener('click', () => {
        navMenu.classList.remove('active');
        navToggle.setAttribute('aria-expanded', false);
        navToggle.innerHTML = '&#x2630;';
      });
    });
  };

  // --- 4. Scroll Reveal Animations ---
  const initScrollAnimations = () => {
    const fadeElements = document.querySelectorAll('.fade-in-scroll');
    if (fadeElements.length === 0) return;
    
    const observerOptions = {
      root: null, // viewport
      rootMargin: '0px',
      threshold: 0.15 // trigger when 15% is visible
    };
    
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('revealed');
          observer.unobserve(entry.target); // Animates only once
        }
      });
    }, observerOptions);
    
    fadeElements.forEach(el => {
      revealObserver.observe(el);
    });
  };

  // --- 5. Hero Typing Animation ---
  const initHeroTyping = () => {
    const typingSpan = document.querySelector('.typing-text');
    if (!typingSpan) return;
    
    const words = JSON.parse(typingSpan.dataset.words || '["Sainik School", "RIMC", "NDA/CDS", "Academic Tuitions"]');
    let wordIndex = 0;
    let charIndex = 0;
    let isDeleting = false;
    let typeSpeed = 100;
    
    const type = () => {
      const currentWord = words[wordIndex];
      
      if (isDeleting) {
        typingSpan.textContent = currentWord.substring(0, charIndex - 1);
        charIndex--;
        typeSpeed = 50;
      } else {
        typingSpan.textContent = currentWord.substring(0, charIndex + 1);
        charIndex++;
        typeSpeed = 120;
      }
      
      if (!isDeleting && charIndex === currentWord.length) {
        isDeleting = true;
        typeSpeed = 1500; // Pause at full word
      } else if (isDeleting && charIndex === 0) {
        isDeleting = false;
        wordIndex = (wordIndex + 1) % words.length;
        typeSpeed = 500; // Pause before typing next word
      }
      
      setTimeout(type, typeSpeed);
    };
    
    // Start typing loop
    setTimeout(type, 500);
  };

  // --- 6. Testimonial Carousel ---
  const initCarousel = () => {
    const track = document.querySelector('.carousel-track');
    const slides = Array.from(document.querySelectorAll('.carousel-slide'));
    const prevBtn = document.querySelector('.carousel-btn-prev');
    const nextBtn = document.querySelector('.carousel-btn-next');
    const dotsContainer = document.querySelector('.carousel-dots');
    
    if (!track || slides.length === 0) return;
    
    let currentIndex = 0;
    let isTransitioning = false;
    
    // Create dots indicator
    dotsContainer.innerHTML = '';
    slides.forEach((_, idx) => {
      const dot = document.createElement('div');
      dot.className = `carousel-dot ${idx === 0 ? 'active' : ''}`;
      dot.setAttribute('data-index', idx);
      dot.addEventListener('click', () => {
        if (isTransitioning) return;
        moveToSlide(idx);
      });
      dotsContainer.appendChild(dot);
    });
    
    const dots = Array.from(dotsContainer.querySelectorAll('.carousel-dot'));
    
    const updateDots = (index) => {
      dots.forEach(dot => dot.classList.remove('active'));
      dots[index].classList.add('active');
    };
    
    const moveToSlide = (index) => {
      isTransitioning = true;
      currentIndex = index;
      track.style.transform = `translateX(-${index * 100}%)`;
      updateDots(index);
      setTimeout(() => { isTransitioning = false; }, 500);
    };
    
    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        if (isTransitioning) return;
        let nextIndex = (currentIndex + 1) % slides.length;
        moveToSlide(nextIndex);
      });
    }
    
    if (prevBtn) {
      prevBtn.addEventListener('click', () => {
        if (isTransitioning) return;
        let prevIndex = (currentIndex - 1 + slides.length) % slides.length;
        moveToSlide(prevIndex);
      });
    }
    
    // Auto slide
    let autoSlideInterval = setInterval(() => {
      let nextIndex = (currentIndex + 1) % slides.length;
      moveToSlide(nextIndex);
    }, 6000);
    
    // Pause auto slide on hover
    const container = document.querySelector('.carousel-container');
    if (container) {
      container.addEventListener('mouseenter', () => clearInterval(autoSlideInterval));
      container.addEventListener('mouseleave', () => {
        autoSlideInterval = setInterval(() => {
          let nextIndex = (currentIndex + 1) % slides.length;
          moveToSlide(nextIndex);
        }, 6000);
      });
    }
  };

  // --- 7. Interactive Accordion FAQ ---
  const initFaq = () => {
    const faqHeaders = document.querySelectorAll('.faq-header');
    
    faqHeaders.forEach(header => {
      header.addEventListener('click', () => {
        const item = header.parentElement;
        const isActive = item.classList.contains('active');
        
        // Close all other FAQ items
        document.querySelectorAll('.faq-item').forEach(otherItem => {
          otherItem.classList.remove('active');
          const body = otherItem.querySelector('.faq-body');
          if (body) body.style.maxHeight = null;
        });
        
        // Toggle selected item
        if (!isActive) {
          item.classList.add('active');
          const body = item.querySelector('.faq-body');
          if (body) {
            body.style.maxHeight = body.scrollHeight + 'px';
          }
        }
      });
    });
  };

  // --- 8. Tab Navigation (Course Filters) ---
  const initCourseTabs = () => {
    const tabButtons = document.querySelectorAll('.tab-btn');
    const tabContents = document.querySelectorAll('.tabs-content');
    
    if (tabButtons.length === 0) return;
    
    tabButtons.forEach(btn => {
      btn.addEventListener('click', () => {
        // Remove active class from all buttons
        tabButtons.forEach(b => b.classList.remove('active'));
        // Hide all contents
        tabContents.forEach(c => c.classList.remove('active'));
        
        // Add active class to clicked button
        btn.classList.add('active');
        
        // Show matching content
        const targetId = btn.dataset.tab;
        const targetContent = document.getElementById(targetId);
        if (targetContent) {
          targetContent.classList.add('active');
          
          // Re-trigger scroll reveal observer since heights might change
          initScrollAnimations();
        }
      });
    });
  };

  // --- 9. Form Validation & Submission ---
  const initFormHandlers = () => {
    const contactForm = document.getElementById('contact-form');
    const admissionForm = document.getElementById('admission-form');
    
    const validateField = (input) => {
      const group = input.closest('.form-group');
      if (!group) return true;
      
      let isValid = true;
      
      // Basic required validation
      if (input.hasAttribute('required') && !input.value.trim()) {
        isValid = false;
      }
      
      // Email validation
      if (isValid && input.type === 'email' && input.value.trim()) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        isValid = emailRegex.test(input.value.trim());
      }
      
      // Phone number validation (at least 10 digits)
      if (isValid && input.type === 'tel' && input.value.trim()) {
        const phoneRegex = /^\+?[0-9\s-]{10,15}$/;
        isValid = phoneRegex.test(input.value.trim());
      }
      
      if (!isValid) {
        group.classList.add('has-error');
      } else {
        group.classList.remove('has-error');
      }
      
      return isValid;
    };
    
    const setupForm = (form) => {
      if (!form) return;
      
      const inputs = form.querySelectorAll('input, select, textarea');
      const successBox = form.parentElement.querySelector('.success-message-box');
      
      // Live validation on blur
      inputs.forEach(input => {
        input.addEventListener('blur', () => validateField(input));
        input.addEventListener('input', () => {
          // Clear error during typing if valid
          const group = input.closest('.form-group');
          if (group && group.classList.contains('has-error')) {
            validateField(input);
          }
        });
      });
      
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        
        let isFormValid = true;
        inputs.forEach(input => {
          if (!validateField(input)) {
            isFormValid = false;
          }
        });
        
        if (isFormValid) {
          // Gather form data
          const formData = {};
          inputs.forEach(input => {
            formData[input.name || input.id] = input.value;
          });
          
          // Store locally for demo purposes
          const formName = form.id;
          const submissions = JSON.parse(localStorage.getItem(formName) || '[]');
          submissions.push({
            timestamp: new Date().toISOString(),
            data: formData
          });
          localStorage.setItem(formName, JSON.stringify(submissions));
          
          // Show success message and reset form
          form.reset();
          if (successBox) {
            successBox.style.display = 'block';
            successBox.scrollIntoView({ behavior: 'smooth', block: 'center' });
            
            // Fade out success box after 8 seconds
            setTimeout(() => {
              successBox.style.display = 'none';
            }, 8000);
          }
        }
      });
    };
    
    const leadForm = document.getElementById('lead-form');
    setupForm(contactForm);
    setupForm(admissionForm);
    setupForm(leadForm);
  };

  // Initialize all features
  initTheme();
  initHeaderScroll();
  initMobileNav();
  initScrollAnimations();
  initHeroTyping();
  initCarousel();
  initFaq();
  initCourseTabs();
  initFormHandlers();
});
