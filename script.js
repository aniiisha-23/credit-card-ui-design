document.addEventListener('DOMContentLoaded', () => {
  
  // ==========================================================================
  // DOM ELEMENT SELECTORS
  // ==========================================================================
  
  // Credit Card Elements
  const card3D = document.getElementById('card-3d');
  const cardInner = document.getElementById('card-inner-element');
  const cardFront = document.querySelector('.card-front');
  const cardBack = document.querySelector('.card-back');
  const cardShine = document.querySelector('.card-shine');
  const cardTextureFront = document.getElementById('card-texture-front');
  const cardTextureBack = document.getElementById('card-texture-back');
  const cardChip = document.getElementById('card-chip-element');
  const cardNfcIcon = document.getElementById('card-nfc-icon');
  const cardNetworkElement = document.getElementById('card-network-element');
  
  // Card Text Fields
  const cardNumDisplay = document.getElementById('card-num-front');
  const cardHolderDisplay = document.getElementById('card-holder-front');
  const cardExpiryDisplay = document.getElementById('card-expiry-front');
  const cardCvvDisplay = document.getElementById('card-cvv-back');
  const signatureMock = document.getElementById('signature-mock');
  
  // Input Form Controls
  const inputHolder = document.getElementById('input-holder');
  const inputNumber = document.getElementById('input-number');
  const inputExpiry = document.getElementById('input-expiry');
  const inputCvv = document.getElementById('input-cvv');
  
  // Button Actions
  const btnFlip = document.getElementById('btn-flip');
  const btnReveal = document.getElementById('btn-reveal');
  const revealIcon = document.getElementById('reveal-icon');
  const revealText = document.getElementById('reveal-text');
  const btnReset = document.getElementById('btn-reset');
  const btnFreeze = document.getElementById('btn-freeze');
  const freezeText = document.getElementById('freeze-text');
  const btnCompileDesign = document.getElementById('btn-compile-design');
  
  // Tab Controls
  const tabButtons = document.querySelectorAll('.tab-btn');
  const tabContents = document.querySelectorAll('.tab-content');
  
  // Customizer Selectors
  const themeOptions = document.querySelectorAll('.theme-option');
  const textureButtons = document.querySelectorAll('.texture-btn');
  const fontOptions = document.querySelectorAll('.font-option');
  const selectChip = document.getElementById('select-chip');
  const selectLogo = document.getElementById('select-logo');
  const toggleEmboss = document.getElementById('toggle-emboss');
  const toggleNfcVisibility = document.getElementById('toggle-nfc-visibility');
  const sliderShine = document.getElementById('slider-shine');
  const valShineSlider = document.getElementById('val-shine-slider');
  
  // Spec Sheet Values
  const specTheme = document.getElementById('spec-theme');
  const specTexture = document.getElementById('spec-texture');
  const specFont = document.getElementById('spec-font');
  const specChip = document.getElementById('spec-chip');
  
  // Ambient Glow Sliders
  const glowPink = document.getElementById('glow-pink');
  const glowBlue = document.getElementById('glow-blue');
  const bgGlowPink = document.querySelector('.bg-glow-pink');
  const bgGlowBlue = document.querySelector('.bg-glow-blue');
  
  // Preset Gallery
  const presetCardItems = document.querySelectorAll('.preset-card-item');
  const qualityPills = document.querySelectorAll('.quality-pill');
  
  // Toast & Notifications
  const toast = document.getElementById('toast');
  const toastMsg = document.getElementById('toast-msg');

  // App State variables
  let isCardFlipped = false;
  let isRevealed = false;
  let isFrozen = false;
  let currentCardTheme = 'theme-pink-neon';
  let currentCardTexture = 'texture-matte';
  let currentCardFont = 'font-space-grotesk';
  let activeQuality = 'figma';

  // ==========================================================================
  // 3D PERSPECTIVE PARALLAX TILT EFFECT & REFLECTION SHINE
  // ==========================================================================
  
  const handleCardTilt = (e) => {
    if (isCardFlipped) return; // Do not tilt when card is showing back

    const rect = card3D.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    // Normalize coordinates from -0.5 to 0.5
    const normalizedX = (x / rect.width) - 0.5;
    const normalizedY = (y / rect.height) - 0.5;
    
    // Max rotation angles (degrees)
    const maxRotateX = 18;
    const maxRotateY = -18;
    
    const rotateX = normalizedY * maxRotateX;
    const rotateY = normalizedX * maxRotateY;
    
    card3D.style.transform = `rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
    
    // Shift reflection coordinate highlights
    const shineX = (normalizedX + 0.5) * 100;
    const shineY = (normalizedY + 0.5) * 100;
    const opacity = sliderShine.value / 100;
    cardShine.style.background = `radial-gradient(circle at ${shineX}% ${shineY}%, rgba(255, 255, 255, ${opacity * 0.35}) 0%, rgba(255, 255, 255, 0) 65%)`;
  };

  const resetCardTilt = () => {
    card3D.style.transform = 'rotateX(0deg) rotateY(0deg)';
    const opacity = sliderShine.value / 100;
    cardShine.style.background = `linear-gradient(135deg, rgba(255, 255, 255, ${opacity * 0.3}) 0%, rgba(255, 255, 255, 0) 50%, rgba(0, 0, 0, 0.1) 100%)`;
  };

  card3D.addEventListener('mousemove', handleCardTilt);
  card3D.addEventListener('mouseleave', resetCardTilt);
  
  // Mobile touch support
  card3D.addEventListener('touchmove', (e) => {
    if (e.touches.length > 0) {
      handleCardTilt(e.touches[0]);
    }
  });
  card3D.addEventListener('touchend', resetCardTilt);

  // ==========================================================================
  // CARD FLIP CONTROLLER
  // ==========================================================================
  
  const toggleCardFlip = () => {
    isCardFlipped = !isCardFlipped;
    if (isCardFlipped) {
      cardInner.classList.add('flipped');
      resetCardTilt();
    } else {
      cardInner.classList.remove('flipped');
    }
  };

  btnFlip.addEventListener('click', toggleCardFlip);

  // Auto flip when CVV focused
  inputCvv.addEventListener('focus', () => {
    if (!isCardFlipped) {
      isCardFlipped = true;
      cardInner.classList.add('flipped');
    }
  });

  inputCvv.addEventListener('blur', () => {
    if (isCardFlipped) {
      isCardFlipped = false;
      cardInner.classList.remove('flipped');
    }
  });

  // ==========================================================================
  // FORM SYNCHRONIZATION & CARD NUMBER FORMATTING
  // ==========================================================================
  
  // Format Card Number
  inputNumber.addEventListener('input', (e) => {
    let value = e.target.value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
    let formattedValue = '';
    
    for (let i = 0; i < value.length; i++) {
      if (i > 0 && i % 4 === 0) {
        formattedValue += ' ';
      }
      formattedValue += value[i];
    }
    e.target.value = formattedValue;
    updateCardNumberDisplay(formattedValue);
  });

  const updateCardNumberDisplay = (numStr) => {
    if (!numStr) {
      cardNumDisplay.textContent = '•••• •••• •••• ••••';
      return;
    }
    
    if (isRevealed) {
      cardNumDisplay.textContent = numStr.padEnd(19, '•');
    } else {
      let rawDigits = numStr.replace(/\s/g, '');
      let masked = '';
      for (let i = 0; i < rawDigits.length; i++) {
        if (i < 12) {
          masked += '•';
        } else {
          masked += rawDigits[i];
        }
        if ((i + 1) % 4 === 0 && i < 15) {
          masked += ' ';
        }
      }
      cardNumDisplay.textContent = masked.padEnd(19, '•');
    }
  };

  // Expiration date MM/YY formatting
  inputExpiry.addEventListener('input', (e) => {
    let value = e.target.value.replace(/\D/g, '');
    if (value.length > 2) {
      value = value.substring(0, 2) + '/' + value.substring(2, 4);
    }
    e.target.value = value;
    cardExpiryDisplay.textContent = value ? value.padEnd(5, '•') : '••/••';
  });

  // Name mirroring
  inputHolder.addEventListener('input', (e) => {
    const value = e.target.value.toUpperCase();
    if (value) {
      cardHolderDisplay.textContent = value;
      signatureMock.textContent = e.target.value;
    } else {
      cardHolderDisplay.textContent = 'ANISHA SEMWAL';
      signatureMock.textContent = 'Anisha Semwal';
    }
  });

  // CVV masking
  inputCvv.addEventListener('input', (e) => {
    const value = e.target.value.replace(/\D/g, '');
    e.target.value = value;
    if (value) {
      cardCvvDisplay.textContent = isRevealed ? value : '•'.repeat(value.length);
    } else {
      cardCvvDisplay.textContent = '•••';
    }
  });

  // ==========================================================================
  // CUSTOMIZER: THEMES, TEXTURES, AND TYPOGRAPHY SWAPPING
  // ==========================================================================
  
  // Theme swapper
  themeOptions.forEach(option => {
    option.addEventListener('click', () => {
      const selectedTheme = option.getAttribute('data-theme');
      
      themeOptions.forEach(opt => opt.classList.remove('active'));
      option.classList.add('active');
      
      cardFront.className = `card-face card-front ${selectedTheme}`;
      cardBack.className = `card-face card-back ${selectedTheme}`;
      currentCardTheme = selectedTheme;
      
      updateSystemColors(selectedTheme);
      
      // Update Spec Sheet
      specTheme.textContent = option.querySelector('span').textContent;
    });
  });

  const updateSystemColors = (themeName) => {
    let accent = '#ff0055';
    let secondary = '#ff5e97';
    
    if (themeName === 'theme-obsidian-gold') { accent = '#ffaa00'; secondary = '#ffd077'; }
    else if (themeName === 'theme-cobalt-cyan') { accent = '#00d9ff'; secondary = '#80ebff'; }
    else if (themeName === 'theme-emerald-violet') { accent = '#00ffaa'; secondary = '#77ffd0'; }
    else if (themeName === 'theme-sunset-coral') { accent = '#ff5e62'; secondary = '#ff9966'; }
    else if (themeName === 'theme-cyberpunk-green') { accent = '#39ff14'; secondary = '#00f2fe'; }
    else if (themeName === 'theme-glacier-ice') { accent = '#7f00ff'; secondary = '#e100ff'; }
    else if (themeName === 'theme-carbon-stealth') { accent = '#ffffff'; secondary = '#888888'; }

    document.documentElement.style.setProperty('--accent-glow', accent);
    document.documentElement.style.setProperty('--accent-secondary', secondary);
  };

  // Texture swapper
  textureButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const targetTexture = btn.getAttribute('data-texture');
      
      textureButtons.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      
      // Apply class texture to elements
      cardTextureFront.className = `card-texture-overlay ${targetTexture}`;
      cardTextureBack.className = `card-texture-overlay ${targetTexture}`;
      currentCardTexture = targetTexture;
      
      // Update Spec Sheet
      specTexture.textContent = btn.textContent;
    });
  });

  // Font swapper
  fontOptions.forEach(opt => {
    opt.addEventListener('click', () => {
      const targetFontClass = opt.getAttribute('data-font');
      
      fontOptions.forEach(o => o.classList.remove('active'));
      opt.classList.add('active');
      
      // Update typography elements
      cardNumDisplay.className = `card-number-display ${targetFontClass}`;
      cardHolderDisplay.className = `value ${targetFontClass}`;
      cardExpiryDisplay.className = `value ${targetFontClass}`;
      cardCvvDisplay.className = `cvv-value ${targetFontClass}`;
      currentCardFont = targetFontClass;
      
      // Retain embossing if active
      if (toggleEmboss.checked) {
        cardNumDisplay.classList.add('embossed-text');
      }
      
      // Update Spec Sheet
      specFont.textContent = opt.querySelector('.font-preview').textContent;
    });
  });

  // Embossing Toggle
  toggleEmboss.addEventListener('change', (e) => {
    if (e.target.checked) {
      cardNumDisplay.classList.add('embossed-text');
    } else {
      cardNumDisplay.classList.remove('embossed-text');
    }
  });

  // NFC Visibility Toggle
  toggleNfcVisibility.addEventListener('change', (e) => {
    if (e.target.checked) {
      cardNfcIcon.classList.remove('hidden');
    } else {
      cardNfcIcon.classList.add('hidden');
    }
  });

  // Hardware Customizers (EMV chip & Logo swapper)
  selectChip.addEventListener('change', (e) => {
    const chipVal = e.target.value;
    cardChip.className = `emv-chip ${chipVal}`;
    
    // Update Spec
    const selectEl = e.target;
    specChip.textContent = selectEl.options[selectEl.selectedIndex].text;
  });

  selectLogo.addEventListener('change', (e) => {
    const logoVal = e.target.value;
    
    if (logoVal === 'logo-mastercard') {
      cardNetworkElement.innerHTML = `
        <svg class="network-logo logo-mastercard" viewBox="0 0 24 24" fill="none" stroke-width="0">
          <circle cx="9" cy="12" r="7" fill="rgba(255,255,255,0.8)" style="mix-blend-mode: overlay;" />
          <circle cx="15" cy="12" r="7" fill="rgba(255,255,255,0.6)" style="mix-blend-mode: overlay;" />
        </svg>
      `;
    } else if (logoVal === 'logo-visa') {
      cardNetworkElement.innerHTML = `
        <span class="network-logo font-mono" style="font-size: 16px; font-weight: 800; font-style: italic; color: rgba(255,255,255,0.9); padding-right: 4px;">VISA</span>
      `;
    } else if (logoVal === 'logo-amex') {
      cardNetworkElement.innerHTML = `
        <span class="network-logo font-montserrat" style="font-size: 11px; font-weight: 800; color: rgba(255,255,255,0.85); border: 1.5px solid rgba(255,255,255,0.8); padding: 2px 6px; border-radius: 4px; letter-spacing:0.5px;">AMEX</span>
      `;
    } else {
      cardNetworkElement.innerHTML = ''; // Plain Minimalist
    }
  });

  // Reflection Opacity Range Slider
  sliderShine.addEventListener('input', (e) => {
    const val = e.target.value;
    valShineSlider.textContent = val + '%';
    cardShine.style.opacity = val / 100;
  });

  // Background neon adjuster sliders
  glowPink.addEventListener('input', (e) => {
    bgGlowPink.style.opacity = (e.target.value / 100) * 0.22;
  });

  glowBlue.addEventListener('input', (e) => {
    bgGlowBlue.style.opacity = (e.target.value / 100) * 0.22;
  });

  // ==========================================================================
  // CONFIGURATION TAB SWITCHING
  // ==========================================================================
  
  tabButtons.forEach(button => {
    button.addEventListener('click', () => {
      const tabTarget = button.getAttribute('data-tab');
      
      tabButtons.forEach(btn => btn.classList.remove('active'));
      tabContents.forEach(content => content.classList.remove('active'));
      
      button.classList.add('active');
      document.getElementById(tabTarget).classList.add('active');
    });
  });

  // ==========================================================================
  // GENERAL CONTROLS: REVEAL DETAILS, RESET, LOCK CANVAS
  // ==========================================================================
  
  // Toggle Visibility of Card details
  btnReveal.addEventListener('click', () => {
    isRevealed = !isRevealed;
    if (isRevealed) {
      revealText.textContent = 'Hide Details';
      revealIcon.innerHTML = `
        <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/>
        <line x1="1" y1="1" x2="23" y2="23"/>
      `;
    } else {
      revealText.textContent = 'Reveal Card';
      revealIcon.innerHTML = `
        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
        <circle cx="12" cy="12" r="3"/>
      `;
    }
    
    // Refresh card faces
    updateCardNumberDisplay(inputNumber.value);
    
    // Sync CVV showing status
    const cvvVal = inputCvv.value;
    if (cvvVal) {
      cardCvvDisplay.textContent = isRevealed ? cvvVal : '•'.repeat(cvvVal.length);
    }
  });

  // Lock Layer mechanism
  btnFreeze.addEventListener('click', () => {
    isFrozen = !isFrozen;
    if (isFrozen) {
      cardFront.style.filter = 'grayscale(1) brightness(0.65) blur(1px)';
      cardBack.style.filter = 'grayscale(1) brightness(0.65) blur(1px)';
      btnFreeze.classList.add('active');
      btnFreeze.style.background = 'rgba(255, 50, 50, 0.15)';
      btnFreeze.style.borderColor = 'rgba(255, 50, 50, 0.4)';
      freezeText.textContent = 'Unlock Canvas';
      showToast('Canvas layer locked. Controls disabled.', '#ff5252');
    } else {
      cardFront.style.filter = 'none';
      cardBack.style.filter = 'none';
      btnFreeze.classList.remove('active');
      btnFreeze.style.background = '';
      btnFreeze.style.borderColor = '';
      freezeText.textContent = 'Lock Layer';
      showToast('Canvas layer unlocked.');
    }
  });

  // Reset Canvas back to neon default state
  btnReset.addEventListener('click', () => {
    if (isFrozen) {
      showToast('Unlock canvas first before resetting.', '#ffaa00');
      return;
    }
    
    inputHolder.value = 'Anisha Semwal';
    inputNumber.value = '4820 5940 8827 8848';
    inputExpiry.value = '08/29';
    inputCvv.value = '384';
    
    // Trigger input synchronization events
    inputHolder.dispatchEvent(new Event('input'));
    inputNumber.dispatchEvent(new Event('input'));
    inputExpiry.dispatchEvent(new Event('input'));
    inputCvv.dispatchEvent(new Event('input'));
    
    // Reset selections
    document.querySelector('.theme-option[data-theme="theme-pink-neon"]').click();
    document.querySelector('.texture-btn[data-texture="texture-matte"]').click();
    document.querySelector('.font-option[data-font="font-space-grotesk"]').click();
    
    selectChip.value = 'chip-gold';
    selectChip.dispatchEvent(new Event('change'));
    
    selectLogo.value = 'logo-mastercard';
    selectLogo.dispatchEvent(new Event('change'));
    
    toggleEmboss.checked = false;
    toggleEmboss.dispatchEvent(new Event('change'));
    
    toggleNfcVisibility.checked = true;
    toggleNfcVisibility.dispatchEvent(new Event('change'));
    
    sliderShine.value = 80;
    sliderShine.dispatchEvent(new Event('input'));
    
    glowPink.value = 80;
    glowPink.dispatchEvent(new Event('input'));
    
    glowBlue.value = 70;
    glowBlue.dispatchEvent(new Event('input'));
    
    showToast('Canvas configuration restored to defaults.');
  });

  // Helper to trigger custom Toast alerts
  const showToast = (message, color = '#00ffaa') => {
    toastMsg.textContent = message;
    const toastIcon = toast.querySelector('.toast-icon');
    toastIcon.style.color = color;
    toast.classList.add('active');
    
    setTimeout(() => {
      toast.classList.remove('active');
    }, 3500);
  };

  // ==========================================================================
  // PREBUILT TEMPLATE LOADER
  // ==========================================================================
  
  presetCardItems.forEach(item => {
    item.addEventListener('click', () => {
      if (isFrozen) {
        showToast('Unlock canvas first before loading presets.', '#ff5252');
        return;
      }
      
      const preset = item.getAttribute('data-preset');
      
      presetCardItems.forEach(i => i.classList.remove('active'));
      item.add('active'); // active layout class
      item.classList.add('active');
      
      if (preset === 'stealth-obsidian') {
        // Load gold templates
        document.querySelector('.theme-option[data-theme="theme-obsidian-gold"]').click();
        document.querySelector('.texture-btn[data-texture="texture-matte"]').click();
        document.querySelector('.font-option[data-font="font-garamond"]').click();
        
        selectChip.value = 'chip-gold';
        selectChip.dispatchEvent(new Event('change'));
        
        selectLogo.value = 'logo-mastercard';
        selectLogo.dispatchEvent(new Event('change'));
        
        toggleEmboss.checked = true;
        toggleEmboss.dispatchEvent(new Event('change'));
        
        inputNumber.value = '8820 9044 1950 0909';
        inputNumber.dispatchEvent(new Event('input'));
        
        showToast('Preset loaded: Stealth Obsidian Gold');
      } 
      else if (preset === 'neon-dream') {
        document.querySelector('.theme-option[data-theme="theme-pink-neon"]').click();
        document.querySelector('.texture-btn[data-texture="texture-hologram"]').click();
        document.querySelector('.font-option[data-font="font-space-grotesk"]').click();
        
        selectChip.value = 'chip-platinum';
        selectChip.dispatchEvent(new Event('change'));
        
        selectLogo.value = 'logo-visa';
        selectLogo.dispatchEvent(new Event('change'));
        
        toggleEmboss.checked = false;
        toggleEmboss.dispatchEvent(new Event('change'));
        
        inputNumber.value = '4820 5940 8827 8848';
        inputNumber.dispatchEvent(new Event('input'));
        
        showToast('Preset loaded: Pink Neon Dream');
      }
      else if (preset === 'glacier-cyber') {
        document.querySelector('.theme-option[data-theme="theme-glacier-ice"]').click();
        document.querySelector('.texture-btn[data-texture="texture-brushed"]').click();
        document.querySelector('.font-option[data-font="font-mono"]').click();
        
        selectChip.value = 'chip-platinum';
        selectChip.dispatchEvent(new Event('change'));
        
        selectLogo.value = 'logo-amex';
        selectLogo.dispatchEvent(new Event('change'));
        
        toggleEmboss.checked = false;
        toggleEmboss.dispatchEvent(new Event('change'));
        
        inputNumber.value = '3782 5900 8827 1948';
        inputNumber.dispatchEvent(new Event('input'));
        
        showToast('Preset loaded: Glacier Cyber Spark');
      }
      else if (preset === 'carbon-minimal') {
        document.querySelector('.theme-option[data-theme="theme-carbon-stealth"]').click();
        document.querySelector('.texture-btn[data-texture="texture-carbon"]').click();
        document.querySelector('.font-option[data-font="font-montserrat"]').click();
        
        selectChip.value = 'chip-dark';
        selectChip.dispatchEvent(new Event('change'));
        
        selectLogo.value = 'logo-none';
        selectLogo.dispatchEvent(new Event('change'));
        
        toggleEmboss.checked = true;
        toggleEmboss.dispatchEvent(new Event('change'));
        
        inputNumber.value = '4000 1200 8830 0000';
        inputNumber.dispatchEvent(new Event('input'));
        
        showToast('Preset loaded: Carbon Stealth Minimalist');
      }
    });
  });

  // ==========================================================================
  // QUALITY SELECTION & simulated RENDER EXPORT
  // ==========================================================================
  
  qualityPills.forEach(pill => {
    pill.addEventListener('click', () => {
      qualityPills.forEach(p => p.classList.remove('active'));
      pill.classList.add('active');
      activeQuality = pill.getAttribute('data-quality');
    });
  });

  // Export Layout compile trigger
  btnCompileDesign.addEventListener('click', () => {
    if (isFrozen) {
      showToast('Unlock canvas first before exporting design layout.', '#ff5252');
      return;
    }
    
    // Disable compile button to simulate process
    btnCompileDesign.disabled = true;
    btnCompileDesign.style.opacity = '0.6';
    btnCompileDesign.querySelector('span').textContent = 'Compiling...';
    
    // Multistage logs using toasts
    showToast('Initializing PROPHECY Engine compilation...', 'var(--accent-glow)');
    
    setTimeout(() => {
      showToast('Compiling custom HSL shader nodes...', 'var(--accent-secondary)');
      
      setTimeout(() => {
        showToast('Rasterizing typography textures...', '#00d9ff');
        
        setTimeout(() => {
          let extension = '.figma';
          if (activeQuality === '4k') extension = '.png';
          else if (activeQuality === 'print') extension = '.pdf';
          
          btnCompileDesign.disabled = false;
          btnCompileDesign.style.opacity = '';
          btnCompileDesign.querySelector('span').textContent = 'Export Design Layout';
          
          showToast(`Successfully Compiled! File exported: Prophecy_Anisha_Design${extension}`, '#00ffaa');
        }, 1500);
        
      }, 1200);
      
    }, 1000);
  });

  // ==========================================================================
  // BACKGROUND MONOCHROMATIC ART ENGINE (SVG DOODLES DRAW)
  // ==========================================================================
  
  const generateDoodlesBackground = () => {
    const width = window.innerWidth;
    const height = window.innerHeight;
    
    const svgNS = "http://www.w3.org/2000/svg";
    const svgEl = document.createElementNS(svgNS, "svg");
    svgEl.setAttribute("width", "100%");
    svgEl.setAttribute("height", "100%");
    svgEl.setAttribute("style", "position: absolute; top:0; left:0; pointer-events:none;");
    
    const doodleCount = 14;
    for (let i = 0; i < doodleCount; i++) {
      const posX = Math.random() * width;
      const posY = Math.random() * height;
      const scale = 40 + Math.random() * 90;
      const shapeType = Math.floor(Math.random() * 4); // 0: Concentric circles, 1: Cross hair vectors, 2: Wire mesh grid, 3: Concentric polygons
      
      const group = document.createElementNS(svgNS, "g");
      group.setAttribute("transform", `translate(${posX}, ${posY})`);
      group.setAttribute("stroke", "rgba(255,255,255,0.025)");
      group.setAttribute("stroke-width", "1.2");
      group.setAttribute("fill", "none");
      
      if (shapeType === 0) {
        for (let r = 1; r <= 3; r++) {
          const circle = document.createElementNS(svgNS, "circle");
          circle.setAttribute("cx", "0");
          circle.setAttribute("cy", "0");
          circle.setAttribute("r", (scale * (r / 3)).toString());
          group.appendChild(circle);
        }
      } else if (shapeType === 1) {
        const line1 = document.createElementNS(svgNS, "line");
        line1.setAttribute("x1", (-scale).toString());
        line1.setAttribute("y1", "0");
        line1.setAttribute("x2", scale.toString());
        line1.setAttribute("y2", "0");
        
        const line2 = document.createElementNS(svgNS, "line");
        line2.setAttribute("x1", "0");
        line2.setAttribute("y1", (-scale).toString());
        line2.setAttribute("x2", "0");
        line2.setAttribute("y2", scale.toString());
        
        group.appendChild(line1);
        group.appendChild(line2);
      } else if (shapeType === 2) {
        const rect = document.createElementNS(svgNS, "rect");
        rect.setAttribute("x", (-scale/2).toString());
        rect.setAttribute("y", (-scale/2).toString());
        rect.setAttribute("width", scale.toString());
        rect.setAttribute("height", scale.toString());
        rect.setAttribute("rx", "12");
        group.appendChild(rect);
      } else {
        // Draw nested triangles
        for (let t = 1; t <= 2; t++) {
          const tri = document.createElementNS(svgNS, "polygon");
          const s = scale * (t / 2);
          tri.setAttribute("points", `0,${-s} ${s},${s} ${-s},${s}`);
          group.appendChild(tri);
        }
      }
      
      svgEl.appendChild(group);
    }
    
    doodlesContainer.appendChild(svgEl);
  };

  generateDoodlesBackground();

  window.addEventListener('resize', () => {
    doodlesContainer.innerHTML = '';
    generateDoodlesBackground();
  });

});
