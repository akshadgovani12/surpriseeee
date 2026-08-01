/* ==========================================================================
   NAVIGATION & PAGE CONTROL
   ========================================================================== */
function goToPage(pageNumber) {
  // Remove 'active' class from all pages
  const pages = document.querySelectorAll('.page');
  pages.forEach(page => page.classList.remove('active'));

  // Activate target page
  const targetPage = document.getElementById(`page${pageNumber}`);
  if (targetPage) {
    targetPage.classList.add('active');
  }

  // Handle page-specific initializations
  if (pageNumber === 6) {
    initScratchCanvas();
  } else if (pageNumber === 9) {
    // Reveal Next button on Page 9 after a brief delay
    setTimeout(() => {
      const p9Btn = document.getElementById('p9NextBtn');
      if (p9Btn) {
        p9Btn.style.opacity = '1';
        p9Btn.style.pointerEvents = 'auto';
      }
    }, 1500);
  }
}

/* ==========================================================================
   PAGE 4: NICKNAME VALIDATION & FLOATING HEARTS
   ========================================================================== */
function validateNickname() {
  const input = document.getElementById('nicknameInput');
  const errorMsg = document.getElementById('errorMsg');
  const name = input.value.trim();

  // Checks if input is non-empty
  if (name.length > 0) {
    errorMsg.textContent = '';
    createFloatingHearts();
    
    // Proceed to Page 5 after heart animation completes
    setTimeout(() => {
      goToPage(5);
    }, 1800);
  } else {
    errorMsg.textContent = 'Please enter your nickname! 💕';
  }
}

function createFloatingHearts() {
  const container = document.getElementById('heartContainer');
  const hearts = ['💖', '🌸', '✨', '💕', '💗'];
  
  for (let i = 0; i < 20; i++) {
    const heart = document.createElement('div');
    heart.className = 'floating-heart';
    heart.textContent = hearts[Math.floor(Math.random() * hearts.length)];
    
    // Randomize initial horizontal positions and stagger animation delay
    heart.style.left = `${Math.random() * 85 + 5}%`;
    heart.style.animationDelay = `${Math.random() * 0.8}s`;
    
    container.appendChild(heart);

    // Clean up DOM after floating animation ends
    setTimeout(() => {
      heart.remove();
    }, 3500);
  }
}

/* ==========================================================================
   PAGE 6: CANVAS SCRATCH OFF EFFECT
   ========================================================================== */
let canvasInitialized = false;

function initScratchCanvas() {
  if (canvasInitialized) return; // Prevent duplicate initialization

  const canvas = document.getElementById('scratchCanvas');
  const ctx = canvas.getContext('2d');
  const nextBtn = document.getElementById('p6NextBtn');

  // Fill canvas with a dusty/frosted glass overlay
  ctx.fillStyle = '#b0bec5';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  
  // Add dusty overlay text
  ctx.fillStyle = '#eceff1';
  ctx.font = 'bold 16px "Segoe UI", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('✨ Rub here to reveal ✨', canvas.width / 2, canvas.height / 2);

  let isDrawing = false;

  function getPointerPos(e) {
    const rect = canvas.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    return {
      x: clientX - rect.left,
      y: clientY - rect.top
    };
  }

  function scratch(e) {
    if (!isDrawing) return;
    e.preventDefault();

    const { x, y } = getPointerPos(e);

    // Erase destination pixel layer to reveal text underneath
    ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath();
    ctx.arc(x, y, 22, 0, Math.PI * 2);
    ctx.fill();

    checkScratchPercentage();
  }

  function checkScratchPercentage() {
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const pixels = imageData.data;
    let transparentCount = 0;

    // Sample alpha channel values (every 4th byte)
    for (let i = 3; i < pixels.length; i += 4) {
      if (pixels[i] === 0) {
        transparentCount++;
      }
    }

    const percentageCleared = (transparentCount / (pixels.length / 4)) * 100;
    
    // Show Next button once 40% of canvas is cleared
    if (percentageCleared > 40 && nextBtn.style.display === 'none') {
      nextBtn.style.display = 'inline-block';
    }
  }

  // Mouse Events
  canvas.addEventListener('mousedown', (e) => { isDrawing = true; scratch(e); });
  canvas.addEventListener('mousemove', scratch);
  canvas.addEventListener('mouseup', () => isDrawing = false);
  canvas.addEventListener('mouseleave', () => isDrawing = false);

  // Touch Events (Mobile Support)
  canvas.addEventListener('touchstart', (e) => { isDrawing = true; scratch(e); }, { passive: false });
  canvas.addEventListener('touchmove', scratch, { passive: false });
  canvas.addEventListener('touchend', () => isDrawing = false);

  canvasInitialized = true;
}

/* ==========================================================================
   PAGE 7: TOUCH & DRAG CARD SLIDER
   ========================================================================== */
let currentSlide = 0;
const totalSlides = 4;
let startX = 0;
let currentTranslate = 0;
let prevTranslate = 0;
let isDragging = false;

const sliderTrack = document.getElementById('sliderTrack');
const cardSlider = document.getElementById('cardSlider');
const dots = document.querySelectorAll('.dot');

function setSlide(index) {
  currentSlide = index;
  currentTranslate = currentSlide * -100;
  prevTranslate = currentTranslate;
  
  sliderTrack.style.transition = 'transform 0.35s ease-out';
  sliderTrack.style.transform = `translateX(${currentTranslate}%)`;
  
  // Update indicator dots
  dots.forEach((dot, idx) => {
    dot.classList.toggle('active', idx === currentSlide);
  });
}

// Touch / Mouse Drag Logic for Slider
if (cardSlider) {
  // Touch Handlers
  cardSlider.addEventListener('touchstart', (e) => {
    startX = e.touches[0].clientX;
    isDragging = true;
    sliderTrack.style.transition = 'none';
  });

  cardSlider.addEventListener('touchmove', (e) => {
    if (!isDragging) return;
    const currentX = e.touches[0].clientX;
    const diffX = currentX - startX;
    const movePercent = (diffX / cardSlider.offsetWidth) * 100;
    sliderTrack.style.transform = `translateX(${prevTranslate + movePercent}%)`;
  });

  cardSlider.addEventListener('touchend', (e) => {
    if (!isDragging) return;
    isDragging = false;
    const endX = e.changedTouches[0].clientX;
    const diffX = endX - startX;

    if (diffX < -50 && currentSlide < totalSlides - 1) {
      currentSlide++;
    } else if (diffX > 50 && currentSlide > 0) {
      currentSlide--;
    }
    setSlide(currentSlide);
  });

  // Mouse Handlers (Desktop Support)
  cardSlider.addEventListener('mousedown', (e) => {
    startX = e.clientX;
    isDragging = true;
    sliderTrack.style.transition = 'none';
  });

  cardSlider.addEventListener('mousemove', (e) => {
    if (!isDragging) return;
    const diffX = e.clientX - startX;
    const movePercent = (diffX / cardSlider.offsetWidth) * 100;
    sliderTrack.style.transform = `translateX(${prevTranslate + movePercent}%)`;
  });

  cardSlider.addEventListener('mouseup', (e) => {
    if (!isDragging) return;
    isDragging = false;
    const diffX = e.clientX - startX;

    if (diffX < -50 && currentSlide < totalSlides - 1) {
      currentSlide++;
    } else if (diffX > 50 && currentSlide > 0) {
      currentSlide--;
    }
    setSlide(currentSlide);
  });

  cardSlider.addEventListener('mouseleave', () => {
    if (isDragging) {
      isDragging = false;
      setSlide(currentSlide);
    }
  });
}