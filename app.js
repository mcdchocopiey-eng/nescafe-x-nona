(function () {
  'use strict';

  var PRODUCTS = [
    {
      id: 'caramel-macchiato',
      name: 'Caramel Macchiato',
      description: 'Kopi susu manis dengan aroma dan rasa karamel.',
      price: 10000,
      image: 'assets/product-caramel-macchiato.jpg',
      accentClass: 'product-card--accent-caramel'
    },
    {
      id: 'cappuccino',
      name: 'Cappuccino',
      description: 'Kopi susu dengan buih lembut dan sentuhan cokelat tipis.',
      price: 10960,
      image: 'assets/product-cappuccino.jpg',
      accentClass: 'product-card--accent-red'
    },
    {
      id: 'latte',
      name: 'Latte',
      description: 'Kopi susu yang creamy dan ringan di lidah.',
      price: 10900,
      image: 'assets/product-latte.jpg',
      accentClass: 'product-card--accent-sky'
    },
    {
      id: 'ice-black',
      name: 'Ice Black',
      description: 'Kopi hitam dingin siap minum dengan karakter rasa yang bold.',
      price: 9500,
      image: 'assets/product-ice-black.jpg',
      accentClass: 'product-card--accent-espresso'
    }
  ];

  var cardQuantities = {};
  var cart = {};
  var toastTimer = null;
  var currentCheckoutStep = 1;

  var productGridEl = document.getElementById('productGrid');
  var navCartBtn = document.getElementById('navCartBtn');
  var navCartCountEl = document.getElementById('navCartCount');
  var cartItemPillEl = document.getElementById('cartItemPill');
  var cartItemsListEl = document.getElementById('cartItemsList');
  var summaryTotalQtyEl = document.getElementById('summaryTotalQty');
  var summarySubtotalEl = document.getElementById('summarySubtotal');
  var checkoutBtn = document.getElementById('checkoutBtn');
  var checkoutHelperEl = document.getElementById('checkoutHelper');
  var toastEl = document.getElementById('toast');

  // 3-Step Checkout Modal Elements
  var modalEl = document.getElementById('checkoutModal');
  var checkoutStepEyebrowEl = document.getElementById('checkoutStepEyebrow');
  var modalTitleEl = document.getElementById('modalTitle');
  var modalOrderCountEl = document.getElementById('modalOrderCount');
  var modalSubtotalEl = document.getElementById('modalSubtotal');
  var closeModalBtn = document.getElementById('closeModalBtn');
  var checkoutForm = document.getElementById('checkoutForm');
  var stepperItems = document.querySelectorAll('.stepper-item');
  var stepPanels = document.querySelectorAll('.checkout-step-panel');

  var customerNameInput = document.getElementById('customerName');
  var customerWhatsappInput = document.getElementById('customerWhatsapp');
  var customerAddressInput = document.getElementById('customerAddress');
  var errorStep1El = document.getElementById('errorStep1');
  var errorStep2El = document.getElementById('errorStep2');
  var errorStep3El = document.getElementById('errorStep3');
  var checkoutCustomerPreviewEl = document.getElementById('checkoutCustomerPreview');
  var checkoutFinalSummaryEl = document.getElementById('checkoutFinalSummary');

  var toStep2Btn = document.getElementById('toStep2Btn');
  var backToStep1Btn = document.getElementById('backToStep1Btn');
  var toStep3Btn = document.getElementById('toStep3Btn');
  var backToStep2Btn = document.getElementById('backToStep2Btn');
  var resetCartBtn = document.getElementById('resetCartBtn');
  var continueShoppingBtn = document.getElementById('continueShoppingBtn');

  function formatRupiah(amount) {
    return 'Rp' + amount.toLocaleString('id-ID');
  }

  function escapeHtml(text) {
    return String(text)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.hidden = false;
    if (toastTimer) {
      window.clearTimeout(toastTimer);
    }
    toastTimer = window.setTimeout(function () {
      toastEl.hidden = true;
    }, 2400);
  }

  function getProductById(productId) {
    return PRODUCTS.find(function (p) {
      return p.id === productId;
    });
  }

  function renderProducts() {
    if (!productGridEl) return;
    productGridEl.innerHTML = '';

    PRODUCTS.forEach(function (product) {
      cardQuantities[product.id] = cardQuantities[product.id] || 1;

      var card = document.createElement('article');
      card.className = 'product-card ' + product.accentClass;
      card.setAttribute('role', 'listitem');
      card.setAttribute('data-product-id', product.id);

      card.innerHTML =
        '<div class="product-image-wrap">' +
          '<img src="' + product.image + '" alt="NESCAFÉ ' + product.name + '" class="product-image" width="960" height="960" />' +
        '</div>' +
        '<div class="product-info">' +
          '<h3 class="product-name">' + product.name + '</h3>' +
          '<p class="product-desc">' + product.description + '</p>' +
          '<p class="product-price">' + formatRupiah(product.price) + '</p>' +
          '<div class="product-controls">' +
            '<div class="qty-selector" aria-label="Atur jumlah ' + product.name + '">' +
              '<button type="button" class="qty-btn" data-action="dec" data-id="' + product.id + '" aria-label="Kurangi jumlah ' + product.name + '">&minus;</button>' +
              '<span class="qty-value" id="qty-' + product.id + '">' + cardQuantities[product.id] + '</span>' +
              '<button type="button" class="qty-btn" data-action="inc" data-id="' + product.id + '" aria-label="Tambah jumlah ' + product.name + '">+</button>' +
            '</div>' +
            '<button type="button" class="btn-add-cart" data-action="add" data-id="' + product.id + '">Add to Cart</button>' +
          '</div>' +
        '</div>';

      productGridEl.appendChild(card);
    });
  }

  function updateCardQuantity(productId, delta) {
    var next = (cardQuantities[productId] || 1) + delta;
    if (next < 1) next = 1;
    if (next > 99) next = 99;
    cardQuantities[productId] = next;

    var qtyEl = document.getElementById('qty-' + productId);
    if (qtyEl) {
      qtyEl.textContent = String(next);
    }
  }

  function addToCart(productId, triggerBtn) {
    var product = getProductById(productId);
    if (!product) return;

    var qtyToAdd = cardQuantities[productId] || 1;
    cart[productId] = (cart[productId] || 0) + qtyToAdd;

    renderCart();

    if (window.NescafeNonaTracker) {
      window.NescafeNonaTracker.trackAddToCart(product, qtyToAdd);
    }

    if (triggerBtn) {
      triggerBtn.classList.add('is-added');
      triggerBtn.textContent = 'Ditambahkan ✓';
      window.setTimeout(function () {
        triggerBtn.classList.remove('is-added');
        triggerBtn.textContent = 'Add to Cart';
      }, 1100);
    }

    showToast(qtyToAdd + 'x ' + product.name + ' masuk ke keranjang');
  }

  function adjustCartItem(productId, delta) {
    if (!cart[productId]) return;
    var next = cart[productId] + delta;
    if (next <= 0) {
      delete cart[productId];
    } else {
      cart[productId] = Math.min(next, 99);
    }
    renderCart();
  }

  function removeCartItem(productId) {
    delete cart[productId];
    renderCart();
  }

  function getCartSummaryData() {
    var items = [];
    var totalQty = 0;
    var subtotal = 0;

    PRODUCTS.forEach(function (product) {
      var qty = cart[product.id] || 0;
      if (qty > 0) {
        totalQty += qty;
        subtotal += product.price * qty;
        items.push({
          id: product.id,
          name: product.name,
          image: product.image,
          price: product.price,
          qty: qty
        });
      }
    });

    return {
      items: items,
      totalQty: totalQty,
      subtotal: subtotal
    };
  }

  function renderCart() {
    var summary = getCartSummaryData();

    navCartCountEl.textContent = String(summary.totalQty);
    cartItemPillEl.textContent = summary.totalQty + ' item';
    summaryTotalQtyEl.textContent = String(summary.totalQty);
    summarySubtotalEl.textContent = formatRupiah(summary.subtotal);

    checkoutBtn.disabled = summary.totalQty === 0;
    checkoutHelperEl.textContent = summary.totalQty === 0
      ? 'Pilih minimal 1 produk untuk melanjutkan ke checkout.'
      : 'Lanjut ke pengisian Nama, WhatsApp & Shipping Address.';

    if (summary.items.length === 0) {
      cartItemsListEl.innerHTML =
        '<p class="cart-empty-state">Belum ada produk yang dipilih. Pilih varian dari empat kartu di atas untuk mulai.</p>';
      return;
    }

    cartItemsListEl.innerHTML = '';
    summary.items.forEach(function (item) {
      var row = document.createElement('div');
      row.className = 'cart-item-row';
      row.innerHTML =
        '<div class="cart-item-main">' +
          '<img src="' + item.image + '" alt="' + item.name + '" class="cart-item-thumb" width="48" height="48" />' +
          '<div class="cart-item-meta">' +
            '<p class="cart-item-name">' + item.name + '</p>' +
            '<span class="cart-item-unit">' + formatRupiah(item.price) + ' / kaleng</span>' +
          '</div>' +
        '</div>' +
        '<div class="cart-item-actions">' +
          '<div class="cart-mini-qty">' +
            '<button type="button" class="cart-mini-btn" data-cart-action="dec" data-id="' + item.id + '" aria-label="Kurangi ' + item.name + '">&minus;</button>' +
            '<span class="cart-mini-count">' + item.qty + '</span>' +
            '<button type="button" class="cart-mini-btn" data-cart-action="inc" data-id="' + item.id + '" aria-label="Tambah ' + item.name + '">+</button>' +
          '</div>' +
          '<span class="cart-item-line-total">' + formatRupiah(item.price * item.qty) + '</span>' +
          '<button type="button" class="cart-remove-btn" data-cart-action="remove" data-id="' + item.id + '" aria-label="Hapus ' + item.name + '">&times;</button>' +
        '</div>';

      cartItemsListEl.appendChild(row);
    });
  }

  /* ==========================================================================
     3-STEP CHECKOUT FLOW (1. Nama -> 2. WhatsApp -> 3. Shipping Address)
     ========================================================================== */
  function setCheckoutStep(step) {
    currentCheckoutStep = step;

    if (step === 'done') {
      checkoutStepEyebrowEl.textContent = 'CHECKOUT • SELESAI';
      modalTitleEl.textContent = 'Konfirmasi Pesanan';
    } else {
      checkoutStepEyebrowEl.textContent = 'CHECKOUT • LANGKAH ' + step + ' DARI 3';
      var titles = {
        1: 'Isi Nama Lengkap',
        2: 'Isi Nomor WhatsApp',
        3: 'Isi Shipping Address'
      };
      modalTitleEl.textContent = titles[step] || 'Lengkapi Data';
    }

    stepperItems.forEach(function (item) {
      var itemStep = Number(item.getAttribute('data-step'));
      item.classList.remove('is-active', 'is-done');
      if (step === 'done' || itemStep < step) {
        item.classList.add('is-done');
      } else if (itemStep === step) {
        item.classList.add('is-active');
      }
    });

    stepPanels.forEach(function (panel) {
      var panelStep = panel.getAttribute('data-step-panel');
      panel.hidden = String(step) !== panelStep;
    });

    if (step === 1 && customerNameInput) customerNameInput.focus();
    if (step === 2 && customerWhatsappInput) customerWhatsappInput.focus();
    if (step === 3 && customerAddressInput) {
      checkoutCustomerPreviewEl.innerHTML =
        '<div><strong>Nama:</strong> ' + escapeHtml(customerNameInput.value.trim()) + '</div>' +
        '<div><strong>WhatsApp:</strong> ' + escapeHtml(customerWhatsappInput.value.trim()) + '</div>';
      customerAddressInput.focus();
    }
  }

  function validateStep1() {
    var valid = customerNameInput.value.trim().length >= 2;
    errorStep1El.hidden = valid;
    return valid;
  }

  function validateStep2() {
    var digitsOnly = customerWhatsappInput.value.replace(/\D/g, '');
    var valid = digitsOnly.length >= 8 && digitsOnly.length <= 16;
    errorStep2El.hidden = valid;
    return valid;
  }

  function validateStep3() {
    var valid = customerAddressInput.value.trim().length >= 8;
    errorStep3El.hidden = valid;
    return valid;
  }

  function openCheckoutModal() {
    var summary = getCartSummaryData();
    if (summary.totalQty === 0) return;

    if (window.NescafeNonaTracker) {
      window.NescafeNonaTracker.trackInitiateCheckout(
        summary.items,
        summary.subtotal,
        summary.totalQty
      );
    }

    modalOrderCountEl.textContent = summary.totalQty + ' item dipilih';
    modalSubtotalEl.textContent = formatRupiah(summary.subtotal);

    errorStep1El.hidden = true;
    errorStep2El.hidden = true;
    errorStep3El.hidden = true;

    modalEl.hidden = false;
    setCheckoutStep(1);
  }

  function closeCheckoutModal() {
    modalEl.hidden = true;
    checkoutBtn.focus();
  }

  function handleCheckoutSubmit(event) {
    event.preventDefault();
    if (currentCheckoutStep === 1) {
      if (validateStep1()) setCheckoutStep(2);
      return;
    }
    if (currentCheckoutStep === 2) {
      if (validateStep2()) setCheckoutStep(3);
      return;
    }
    if (!validateStep3()) return;

    var summary = getCartSummaryData();
    var checkoutUrl = window.NescafeNonaTracker && window.NescafeNonaTracker.config.CHECKOUT_URL;
    if (checkoutUrl) {
      window.location.href = checkoutUrl;
      return;
    }

    var itemLines = summary.items.map(function (item) {
      return item.qty + '× ' + item.name + ' (' + formatRupiah(item.price * item.qty) + ')';
    }).join(', ');

    checkoutFinalSummaryEl.innerHTML =
      '<div><strong>Nama:</strong> ' + escapeHtml(customerNameInput.value.trim()) + '</div>' +
      '<div><strong>WhatsApp:</strong> ' + escapeHtml(customerWhatsappInput.value.trim()) + '</div>' +
      '<div><strong>Shipping Address:</strong> ' + escapeHtml(customerAddressInput.value.trim()) + '</div>' +
      '<div><strong>Produk:</strong> ' + escapeHtml(itemLines) + '</div>' +
      '<div><strong>Total:</strong> ' + formatRupiah(summary.subtotal) + '</div>';

    setCheckoutStep('done');
  }

  /* ==========================================================================
     NO NA MEMBERS HORIZONTAL CAROUSEL (Buttons + Indicators + Swipe + Keyboard)
     ========================================================================== */
  function initMembersCarousel() {
    var viewport = document.getElementById('membersCarousel');
    var track = document.getElementById('carouselTrack');
    var prevBtn = document.getElementById('carouselPrevBtn');
    var nextBtn = document.getElementById('carouselNextBtn');
    var dotsContainer = document.getElementById('carouselDots');

    if (!viewport || !track || !prevBtn || !nextBtn || !dotsContainer) return;

    var slides = Array.prototype.slice.call(track.querySelectorAll('.member-slide'));
    var currentIndex = 0;
    var pointerStartX = 0;
    var pointerDeltaX = 0;
    var isDragging = false;

    function getVisibleCount() {
      return window.innerWidth <= 767 ? 1 : 2;
    }

    function getMaxIndex() {
      return Math.max(0, slides.length - getVisibleCount());
    }

    function buildDots() {
      var totalStops = getMaxIndex() + 1;
      dotsContainer.innerHTML = '';
      for (var i = 0; i < totalStops; i++) {
        (function (index) {
          var dot = document.createElement('button');
          dot.type = 'button';
          dot.className = 'carousel-dot' + (index === currentIndex ? ' is-active' : '');
          dot.setAttribute('aria-label', 'Slide ' + (index + 1));
          dot.setAttribute('aria-selected', index === currentIndex ? 'true' : 'false');
          dot.addEventListener('click', function () {
            goToSlide(index);
          });
          dotsContainer.appendChild(dot);
        })(i);
      }
    }

    function getSlideStepWidth() {
      if (slides.length === 0) return 0;
      var style = window.getComputedStyle(track);
      var gap = parseFloat(style.gap || style.columnGap || '24') || 24;
      return slides[0].getBoundingClientRect().width + gap;
    }

    function updateCarousel(animate) {
      var maxIndex = getMaxIndex();
      if (currentIndex > maxIndex) currentIndex = maxIndex;
      if (currentIndex < 0) currentIndex = 0;

      var offset = currentIndex * getSlideStepWidth();
      if (!animate) {
        track.classList.add('is-dragging');
      } else {
        track.classList.remove('is-dragging');
      }
      track.style.transform = 'translate3d(' + (-offset) + 'px, 0, 0)';

      prevBtn.disabled = currentIndex === 0;
      nextBtn.disabled = currentIndex >= maxIndex;

      var dots = dotsContainer.querySelectorAll('.carousel-dot');
      dots.forEach(function (dot, idx) {
        var active = idx === currentIndex;
        dot.classList.toggle('is-active', active);
        dot.setAttribute('aria-selected', active ? 'true' : 'false');
      });
    }

    function goToSlide(index) {
      currentIndex = Math.max(0, Math.min(index, getMaxIndex()));
      updateCarousel(true);
    }

    prevBtn.addEventListener('click', function () {
      goToSlide(currentIndex - 1);
    });

    nextBtn.addEventListener('click', function () {
      goToSlide(currentIndex + 1);
    });

    viewport.addEventListener('keydown', function (event) {
      if (event.key === 'ArrowLeft') {
        event.preventDefault();
        goToSlide(currentIndex - 1);
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        goToSlide(currentIndex + 1);
      }
    });

    viewport.addEventListener('pointerdown', function (event) {
      isDragging = true;
      pointerStartX = event.clientX;
      pointerDeltaX = 0;
      track.classList.add('is-dragging');
      viewport.setPointerCapture(event.pointerId);
    });

    viewport.addEventListener('pointermove', function (event) {
      if (!isDragging) return;
      pointerDeltaX = event.clientX - pointerStartX;
      var baseOffset = currentIndex * getSlideStepWidth();
      track.style.transform = 'translate3d(' + (-baseOffset + pointerDeltaX) + 'px, 0, 0)';
    });

    function finishDrag() {
      if (!isDragging) return;
      isDragging = false;
      track.classList.remove('is-dragging');

      var threshold = 48;
      if (pointerDeltaX <= -threshold) {
        goToSlide(currentIndex + 1);
      } else if (pointerDeltaX >= threshold) {
        goToSlide(currentIndex - 1);
      } else {
        updateCarousel(true);
      }
      pointerDeltaX = 0;
    }

    viewport.addEventListener('pointerup', finishDrag);
    viewport.addEventListener('pointercancel', finishDrag);

    var lastVisibleCount = getVisibleCount();
    window.addEventListener('resize', function () {
      var nextVisibleCount = getVisibleCount();
      if (nextVisibleCount !== lastVisibleCount) {
        lastVisibleCount = nextVisibleCount;
        buildDots();
      }
      updateCarousel(false);
    });

    buildDots();
    updateCarousel(false);
  }

  /* ==========================================================================
     TRACKING INITIALIZATION (PageView + ViewContent)
     ========================================================================== */
  function initTracking() {
    if (!window.NescafeNonaTracker) return;

    window.NescafeNonaTracker.trackPageView();

    var collectionSection = document.getElementById('collection');
    var viewContentTracked = false;

    if (collectionSection && 'IntersectionObserver' in window) {
      var observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting && !viewContentTracked) {
            viewContentTracked = true;
            window.NescafeNonaTracker.trackViewContent({
              content_name: 'no na x NESCAFÉ Collection',
              content_ids: PRODUCTS.map(function (p) { return p.id; }),
              content_type: 'product_group',
              currency: 'IDR'
            });
            observer.disconnect();
          }
        });
      }, { threshold: 0.25 });

      observer.observe(collectionSection);
    }
  }

  /* ==========================================================================
     EVENT LISTENERS & BOOTSTRAP
     ========================================================================== */
  if (productGridEl) {
    productGridEl.addEventListener('click', function (event) {
      var btn = event.target.closest('button[data-action]');
      if (!btn) return;
      var action = btn.getAttribute('data-action');
      var productId = btn.getAttribute('data-id');

      if (action === 'inc') {
        updateCardQuantity(productId, 1);
      } else if (action === 'dec') {
        updateCardQuantity(productId, -1);
      } else if (action === 'add') {
        addToCart(productId, btn);
      }
    });
  }

  if (cartItemsListEl) {
    cartItemsListEl.addEventListener('click', function (event) {
      var btn = event.target.closest('button[data-cart-action]');
      if (!btn) return;
      var action = btn.getAttribute('data-cart-action');
      var productId = btn.getAttribute('data-id');

      if (action === 'inc') {
        adjustCartItem(productId, 1);
      } else if (action === 'dec') {
        adjustCartItem(productId, -1);
      } else if (action === 'remove') {
        removeCartItem(productId);
      }
    });
  }

  if (navCartBtn) {
    navCartBtn.addEventListener('click', function () {
      var cartPanel = document.getElementById('cart-summary');
      if (cartPanel) {
        cartPanel.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    });
  }

  if (checkoutBtn) checkoutBtn.addEventListener('click', openCheckoutModal);
  if (closeModalBtn) closeModalBtn.addEventListener('click', closeCheckoutModal);
  if (continueShoppingBtn) continueShoppingBtn.addEventListener('click', closeCheckoutModal);

  if (toStep2Btn) {
    toStep2Btn.addEventListener('click', function () {
      if (validateStep1()) setCheckoutStep(2);
    });
  }

  if (backToStep1Btn) {
    backToStep1Btn.addEventListener('click', function () {
      setCheckoutStep(1);
    });
  }

  if (toStep3Btn) {
    toStep3Btn.addEventListener('click', function () {
      if (validateStep2()) setCheckoutStep(3);
    });
  }

  if (backToStep2Btn) {
    backToStep2Btn.addEventListener('click', function () {
      setCheckoutStep(2);
    });
  }

  if (checkoutForm) {
    checkoutForm.addEventListener('submit', handleCheckoutSubmit);
  }

  if (resetCartBtn) {
    resetCartBtn.addEventListener('click', function () {
      cart = {};
      if (checkoutForm) checkoutForm.reset();
      renderCart();
      closeCheckoutModal();
      showToast('Keranjang dikosongkan');
    });
  }

  if (modalEl) {
    modalEl.addEventListener('click', function (event) {
      if (event.target === modalEl) {
        closeCheckoutModal();
      }
    });
  }

  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape' && modalEl && !modalEl.hidden) {
      closeCheckoutModal();
    }
  });

  renderProducts();
  renderCart();
  initMembersCarousel();
  initTracking();
})();
