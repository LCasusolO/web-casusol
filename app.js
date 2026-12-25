(() => {
  'use strict';

  const catalog = window.CASUSOL_CATALOG;
  const page = document.body.dataset.page || 'home';
  const CART_KEY = 'casusol_bolsa_v1';

  function resolveAsset(src) {
    if (!src) return '';
    if (src.startsWith('/') || src.startsWith('http://') || src.startsWith('https://') || src.startsWith('data:')) {
      return src;
    }
    return `/${src}`;
  }

  /* 1. Header scroll state (home hero transitions to solid ivory) */
  const header = document.getElementById('siteHeader');
  if (header && !header.classList.contains('site-header--solid')) {
    const syncHeader = () => {
      header.classList.toggle('is-scrolled', window.scrollY > 24);
    };
    syncHeader();
    window.addEventListener('scroll', syncHeader, { passive: true });
  }

  /* 2. Safari fallback for <dialog closedby="any"> */
  function attachDialogLightDismissFallback(dialogEl) {
    if (!dialogEl || 'closedBy' in HTMLDialogElement.prototype) return;
    dialogEl.addEventListener('click', (event) => {
      if (event.target !== dialogEl) return;
      const rect = dialogEl.getBoundingClientRect();
      const inside =
        rect.top <= event.clientY &&
        event.clientY <= rect.top + rect.height &&
        rect.left <= event.clientX &&
        event.clientX <= rect.left + rect.width;
      if (!inside) dialogEl.close();
    });
  }

  /* 3. Mount shared dialogs once on every page */
  function mountSharedDialogs() {
    const navItems = [
      { id: 'home', href: '/', label: 'Inicio' },
      { id: 'uniformes', href: '/uniformes', label: 'Uniformes' },
      { id: 'promocion', href: '/promocion', label: 'Promoción' },
      { id: 'ternos', href: '/ternos', label: 'Ternos' },
      { id: 'ubicanos', href: '/ubicanos', label: 'Ubícanos' }
    ];

    const navLinksHtml = navItems
      .map(
        (item) =>
          `<a href="${item.href}"${item.id === page ? ' aria-current="page"' : ''}>${item.label}</a>`
      )
      .join('');

    const container = document.createElement('div');
    container.innerHTML = `
      <dialog id="mobileNavDialog" class="drawer-dialog" closedby="any" aria-label="Menú de navegación">
        <div class="drawer-panel">
          <div class="drawer-top">
            <img src="/assets/web/logo-wordmark-navy.webp?v=6" alt="casusol" class="brand-logo" width="800" height="195">
            <button type="button" class="icon-close" data-close-mobile aria-label="Cerrar menú">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
              </svg>
            </button>
          </div>
          <nav class="drawer-links" aria-label="Secciones">${navLinksHtml}</nav>
        </div>
      </dialog>

      <dialog id="productDialog" class="product-dialog" closedby="any" aria-labelledby="pdTitle">
        <div class="pd-shell">
          <div class="pd-media-col">
            <div class="pd-image-stage">
              <img id="pdImage" src="/assets/web/logo-wordmark-navy.webp?v=6" alt="" width="800" height="195">
            </div>
            <div class="pd-views" id="pdViews" role="tablist" aria-label="Vistas de la prenda"></div>
          </div>

          <div class="pd-info-col">
            <div class="pd-top">
              <div>
                <h3 id="pdTitle" class="pd-title">Modelo</h3>
                <p id="pdSubtitle" class="pd-subtitle"></p>
                <p id="pdPrice" class="pd-price"></p>
              </div>
              <button type="button" class="icon-close" id="pdClose" aria-label="Cerrar detalle del producto">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
                </svg>
              </button>
            </div>

            <p id="pdNote" class="pd-note"></p>

            <form id="pdForm" class="pd-form">
              <div class="field-group" id="pdPieceGroup" hidden>
                <label for="pdPiece">Opción de prenda</label>
                <select id="pdPiece"></select>
              </div>

              <fieldset class="size-fieldset">
                <legend>Selecciona tu talla</legend>
                <div class="size-grid" id="pdSizes"></div>
              </fieldset>

              <div class="pd-qty-row">
                <label for="pdQty">Cantidad</label>
                <div class="qty-stepper">
                  <button type="button" id="pdQtyMinus" aria-label="Disminuir cantidad">-</button>
                  <input id="pdQty" type="number" min="1" max="500" value="1" inputmode="numeric">
                  <button type="button" id="pdQtyPlus" aria-label="Aumentar cantidad">+</button>
                </div>
              </div>

              <div class="field-group">
                <label for="pdCustom">Personalización o detalle (opcional)</label>
                <input id="pdCustom" type="text" placeholder="Ej. Nombre bordado, aula 5.º B o fecha del evento">
              </div>

              <details class="size-guide">
                <summary>Ver guía de tallas referencial</summary>
                <div class="size-guide-wrap">
                  <table class="size-guide-table">
                    <thead>
                      <tr>
                        <th>Talla</th>
                        <th>Referencia</th>
                        <th>Medida aproximada</th>
                      </tr>
                    </thead>
                    <tbody id="pdSizeGuideBody"></tbody>
                  </table>
                </div>
              </details>

              <p class="form-feedback" id="pdFeedback" role="status" aria-live="polite"></p>

              <button type="submit" class="btn-primary pd-submit">Agregar al carrito</button>
            </form>
          </div>
        </div>
      </dialog>

      <dialog id="cartDialog" class="drawer-dialog" closedby="any" aria-labelledby="cartTitle">
        <div class="drawer-panel cart-panel">
          <div class="drawer-top">
            <h3 id="cartTitle">Mi carrito</h3>
            <button type="button" class="icon-close" id="cartClose" aria-label="Cerrar carrito">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
              </svg>
            </button>
          </div>

          <div class="cart-body" id="cartBody"></div>

          <div class="cart-footer">
            <div class="cart-total-row">
              <span>Total estimado (<span id="cartTotalQty">0 prendas</span>)</span>
              <strong id="cartTotalPrice">S/ 0.00</strong>
            </div>
            <button type="button" class="btn-primary cart-continue" id="cartContinue">Ir a pagar con Yape o Plin</button>
          </div>
        </div>
      </dialog>
    `;

    while (container.firstChild) {
      document.body.appendChild(container.firstChild);
    }
  }

  mountSharedDialogs();

  /* 4. Mobile Navigation Drawer */
  const menuToggle = document.getElementById('menuToggle');
  const mobileDialog = document.getElementById('mobileNavDialog');
  attachDialogLightDismissFallback(mobileDialog);

  if (menuToggle && mobileDialog) {
    menuToggle.addEventListener('click', () => {
      mobileDialog.showModal();
      menuToggle.setAttribute('aria-expanded', 'true');
    });
    mobileDialog.addEventListener('close', () => {
      menuToggle.setAttribute('aria-expanded', 'false');
    });
    mobileDialog.querySelectorAll('[data-close-mobile]').forEach((el) => {
      el.addEventListener('click', () => mobileDialog.close());
    });
  }

  /* 5. Shared Persistent Cart State */
  let cart = [];
  try {
    const saved = localStorage.getItem(CART_KEY);
    if (saved) cart = JSON.parse(saved);
    if (!Array.isArray(cart)) cart = [];
  } catch {
    cart = [];
  }

  function saveCart() {
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(cart));
    } catch {
      /* ignore storage errors */
    }
  }

  function formatPEN(amount) {
    if (catalog && typeof catalog.formatPEN === 'function') {
      return catalog.formatPEN(amount);
    }
    return `S/ ${(Number(amount) || 0).toFixed(2)}`;
  }

  function resolveUnitPrice(item) {
    if (item && Number(item.unitPrice) > 0) return Number(item.unitPrice);
    const product = findProductById(item?.id);
    if (catalog && typeof catalog.getUnitPrice === 'function' && product) {
      return catalog.getUnitPrice(product, item?.option);
    }
    return 0;
  }

  function getTotalAmount() {
    return cart.reduce((sum, item) => sum + resolveUnitPrice(item) * item.qty, 0);
  }

  function getTotalQty() {
    return cart.reduce((sum, item) => sum + item.qty, 0);
  }

  function buildEditableCartHtml() {
    if (!cart.length) {
      return `
        <div class="order-empty">
          <p>Tu carrito está vacío. Selecciona una prenda en nuestro catálogo para agregarla con su talla.</p>
          <div class="empty-bag-links">
            <a href="/uniformes">Uniformes escolares</a>
            <a href="/promocion">Casacas y poleras</a>
            <a href="/ternos">Alquiler de ternos</a>
          </div>
        </div>`;
    }

    return cart
      .map((item, idx) => {
        const lineTotal = resolveUnitPrice(item) * item.qty;
        return `
      <div class="cart-item">
        <div class="cart-item-thumb">
          <img src="${resolveAsset(item.thumb)}" alt="${item.name}">
        </div>
        <div class="cart-item-details">
          <strong>${item.name}</strong>
          <span class="cart-item-meta">Talla ${item.size}${item.option ? ` · ${item.option}` : ''}</span>
          ${item.custom ? `<span class="cart-item-meta">${item.custom}</span>` : ''}
          <span class="cart-item-price">${formatPEN(lineTotal)}</span>
          <div class="cart-item-controls">
            <div class="cart-mini-qty">
              <button type="button" data-cart-minus="${idx}" aria-label="Disminuir cantidad">-</button>
              <span>${item.qty}</span>
              <button type="button" data-cart-plus="${idx}" aria-label="Aumentar cantidad">+</button>
            </div>
            <button type="button" class="cart-remove" data-cart-remove="${idx}">Quitar</button>
          </div>
        </div>
      </div>`;
      })
      .join('');
  }

  function bindCartItemActions(rootEl) {
    if (!rootEl) return;
    rootEl.querySelectorAll('[data-cart-minus]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.cartMinus);
        if (!cart[idx]) return;
        cart[idx].qty = Math.max(1, cart[idx].qty - 1);
        saveCart();
        renderCart();
      });
    });
    rootEl.querySelectorAll('[data-cart-plus]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.cartPlus);
        if (!cart[idx]) return;
        cart[idx].qty += 1;
        saveCart();
        renderCart();
      });
    });
    rootEl.querySelectorAll('[data-cart-remove]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.cartRemove);
        cart.splice(idx, 1);
        saveCart();
        renderCart();
      });
    });
  }

  const bagTrigger = document.getElementById('bagTrigger');
  const cartDialog = document.getElementById('cartDialog');
  const cartClose = document.getElementById('cartClose');
  const cartBody = document.getElementById('cartBody');
  const cartCount = document.getElementById('cartCount');
  const cartTotalQty = document.getElementById('cartTotalQty');
  const cartTotalPrice = document.getElementById('cartTotalPrice');
  const cartContinue = document.getElementById('cartContinue');

  const pedidoBagList = document.getElementById('pedidoBagList');
  const pedidoBagCount = document.getElementById('pedidoBagCount');
  const orderItemsList = document.getElementById('orderItemsList');
  const previewTotalQty = document.getElementById('previewTotalQty');

  attachDialogLightDismissFallback(cartDialog);

  let onCartChanged = null;

  function renderCart() {
    const total = getTotalQty();
    const totalAmount = getTotalAmount();
    const totalText = total === 1 ? '1 prenda' : `${total} prendas`;

    if (cartCount) cartCount.textContent = String(total);
    if (cartTotalQty) cartTotalQty.textContent = totalText;
    if (cartTotalPrice) cartTotalPrice.textContent = formatPEN(totalAmount);
    if (previewTotalQty) previewTotalQty.textContent = totalText;
    if (pedidoBagCount) pedidoBagCount.textContent = `${totalText} · ${formatPEN(totalAmount)}`;

    const editableHtml = buildEditableCartHtml();
    if (cartBody) {
      cartBody.innerHTML = editableHtml;
      bindCartItemActions(cartBody);
    }
    if (pedidoBagList) {
      pedidoBagList.innerHTML = editableHtml;
      bindCartItemActions(pedidoBagList);
    }

    if (orderItemsList) {
      if (!cart.length) {
        orderItemsList.innerHTML =
          '<li class="order-empty">Aún no has agregado prendas. Explora uniformes, promoción o ternos.</li>';
      } else {
        orderItemsList.innerHTML = cart
          .map((item) => {
            const lineTotal = resolveUnitPrice(item) * item.qty;
            return `
          <li class="order-item-row">
            <div class="order-item-main">
              <strong>${item.name}</strong>
              <span>Talla ${item.size}${item.option ? ` · ${item.option}` : ''}${item.custom ? ` · ${item.custom}` : ''} · x${item.qty}</span>
            </div>
            <span class="order-item-qty">${formatPEN(lineTotal)}</span>
          </li>`;
          })
          .join('');
      }
    }

    if (typeof onCartChanged === 'function') {
      onCartChanged();
    }
  }

  if (bagTrigger && cartDialog) {
    bagTrigger.addEventListener('click', () => cartDialog.showModal());
  }
  if (cartClose && cartDialog) {
    cartClose.addEventListener('click', () => cartDialog.close());
  }
  if (cartContinue && cartDialog) {
    cartContinue.textContent =
      page === 'pedido' ? 'Ir a la pasarela de pago' : 'Ir a pagar con Yape o Plin';
    cartContinue.addEventListener('click', () => {
      if (page === 'pedido') {
        cartDialog.close();
        document.getElementById('pasarelaPago')?.scrollIntoView({ behavior: 'smooth' });
      } else {
        window.location.href = '/pedido';
      }
    });
  }

  /* 6. Shared Product Detail & Size Picker Modal */
  const productDialog = document.getElementById('productDialog');
  attachDialogLightDismissFallback(productDialog);

  const pdImage = document.getElementById('pdImage');
  const pdViews = document.getElementById('pdViews');
  const pdTitle = document.getElementById('pdTitle');
  const pdSubtitle = document.getElementById('pdSubtitle');
  const pdPrice = document.getElementById('pdPrice');
  const pdNote = document.getElementById('pdNote');
  const pdClose = document.getElementById('pdClose');
  const pdForm = document.getElementById('pdForm');
  const pdPieceGroup = document.getElementById('pdPieceGroup');
  const pdPiece = document.getElementById('pdPiece');
  const pdSizes = document.getElementById('pdSizes');
  const pdQty = document.getElementById('pdQty');
  const pdQtyMinus = document.getElementById('pdQtyMinus');
  const pdQtyPlus = document.getElementById('pdQtyPlus');
  const pdCustom = document.getElementById('pdCustom');
  const pdSizeGuideBody = document.getElementById('pdSizeGuideBody');
  const pdFeedback = document.getElementById('pdFeedback');

  let activeProduct = null;

  function findProductById(id) {
    if (!catalog) return null;
    return (
      catalog.UNIFORMES.find((p) => p.id === id) ||
      catalog.CASACAS.find((p) => p.id === id) ||
      catalog.POLERAS.find((p) => p.id === id) ||
      catalog.TERNOS.find((p) => p.id === id) ||
      null
    );
  }

  function openProductModal(id) {
    const product = findProductById(id);
    if (!product || !productDialog) return;
    activeProduct = product;

    pdTitle.textContent = product.name;
    pdSubtitle.textContent = product.subtitle;
    pdNote.textContent = product.customizationNote || '';
    pdFeedback.textContent = '';
    pdFeedback.classList.remove('is-error');
    pdQty.value = '1';
    pdCustom.value = '';

    pdImage.src = resolveAsset(product.views[0].src);
    pdImage.alt = `${product.name}, ${product.views[0].label}`;

    if (product.views.length > 1) {
      pdViews.hidden = false;
      pdViews.innerHTML = product.views
        .map(
          (view, idx) =>
            `<button type="button" class="pd-view-btn" role="tab" aria-selected="${idx === 0}" data-view-src="${resolveAsset(view.src)}" data-view-label="${view.label}">${view.label}</button>`
        )
        .join('');

      pdViews.querySelectorAll('[data-view-src]').forEach((btn) => {
        btn.addEventListener('click', () => {
          pdViews.querySelectorAll('.pd-view-btn').forEach((b) => {
            b.setAttribute('aria-selected', String(b === btn));
          });
          pdImage.src = resolveAsset(btn.dataset.viewSrc);
          pdImage.alt = `${product.name}, ${btn.dataset.viewLabel}`;
        });
      });
    } else {
      pdViews.hidden = true;
      pdViews.innerHTML = '';
    }

    if (product.pieceOptions && product.pieceOptions.length) {
      pdPieceGroup.hidden = false;
      pdPiece.innerHTML = product.pieceOptions
        .map((opt) => {
          const p = catalog.getUnitPrice ? catalog.getUnitPrice(product, opt) : product.price;
          return `<option value="${opt}">${opt} (${formatPEN(p)})</option>`;
        })
        .join('');
    } else {
      pdPieceGroup.hidden = true;
      pdPiece.innerHTML = '';
    }

    updateModalPrice();

    pdSizes.innerHTML = product.sizes
      .map(
        (size, idx) => `
      <label class="size-option">
        <input type="radio" name="pdSize" value="${size}" ${idx === 0 ? 'checked' : ''}>
        <span>${size}</span>
      </label>`
      )
      .join('');

    const guideRows = catalog.SIZE_GUIDES[product.category] || [];
    pdSizeGuideBody.innerHTML = guideRows
      .map(([talla, ref, med]) => `<tr><td>${talla}</td><td>${ref}</td><td>${med}</td></tr>`)
      .join('');

    productDialog.showModal();
  }

  function updateModalPrice() {
    if (!pdPrice || !activeProduct) return;
    const option = pdPieceGroup && !pdPieceGroup.hidden ? pdPiece.value : '';
    const unit = catalog.getUnitPrice ? catalog.getUnitPrice(activeProduct, option) : activeProduct.price;
    const qty = Math.max(1, parseInt(pdQty?.value || '1', 10) || 1);
    pdPrice.textContent = qty === 1 ? formatPEN(unit) : `${formatPEN(unit)} c/u · ${formatPEN(unit * qty)}`;
  }

  if (pdPiece) pdPiece.addEventListener('change', updateModalPrice);
  if (pdQty) pdQty.addEventListener('input', updateModalPrice);

  if (pdClose) pdClose.addEventListener('click', () => productDialog.close());
  if (pdQtyMinus) {
    pdQtyMinus.addEventListener('click', () => {
      pdQty.value = String(Math.max(1, (parseInt(pdQty.value, 10) || 1) - 1));
      updateModalPrice();
    });
  }
  if (pdQtyPlus) {
    pdQtyPlus.addEventListener('click', () => {
      pdQty.value = String(Math.min(500, (parseInt(pdQty.value, 10) || 1) + 1));
      updateModalPrice();
    });
  }

  if (pdForm) {
    pdForm.addEventListener('submit', (event) => {
      event.preventDefault();
      if (!activeProduct) return;

      const selectedSizeInput = pdForm.querySelector('input[name="pdSize"]:checked');
      const size = selectedSizeInput ? selectedSizeInput.value : '';
      if (!size) {
        pdFeedback.classList.add('is-error');
        pdFeedback.textContent = 'Selecciona una talla antes de agregar.';
        return;
      }

      const qty = Math.max(1, parseInt(pdQty.value, 10) || 1);
      const option = !pdPieceGroup.hidden ? pdPiece.value : '';
      const unitPrice = catalog.getUnitPrice
        ? catalog.getUnitPrice(activeProduct, option)
        : activeProduct.price;
      const custom = pdCustom.value.trim();

      const key = `${activeProduct.id}|${size}|${option}|${custom}`;
      const existing = cart.find((item) => item.key === key);
      if (existing) {
        existing.qty += qty;
        existing.unitPrice = unitPrice;
      } else {
        cart.push({
          key,
          id: activeProduct.id,
          name: activeProduct.name,
          categoryLabel: catalog.CATEGORIES[activeProduct.category]?.label || '',
          thumb: activeProduct.views[0].src,
          size,
          option,
          unitPrice,
          custom,
          qty
        });
      }

      saveCart();
      renderCart();
      pdFeedback.classList.remove('is-error');
      pdFeedback.textContent = `Agregado al carrito (${qty} en talla ${size}).`;
      window.setTimeout(() => {
        if (productDialog.open) productDialog.close();
      }, 420);
    });
  }

  function renderProductCards(targetGrid, items) {
    if (!targetGrid) return;
    if (!items.length) {
      targetGrid.innerHTML =
        '<div class="empty-state">No hay modelos con esa combinación de filtros. Prueba cambiando la variante o el uso escolar.</div>';
      return;
    }

    const ASPECT_DIMS = {
      'portrait-tall': { w: 416, h: 828 },
      square: { w: 1254, h: 1254 },
      'portrait-suit': { w: 864, h: 1152 }
    };

    targetGrid.innerHTML = items
      .map((item) => {
        const priceLabel = item.piecePrices
          ? `Desde ${formatPEN(Math.min(...Object.values(item.piecePrices)))}`
          : formatPEN(item.price);
        const dims = ASPECT_DIMS[item.aspect] || { w: 800, h: 800 };
        return `
      <button type="button" class="product-card" data-product-id="${item.id}">
        <span class="product-visual aspect-${item.aspect}">
          <img src="${resolveAsset(item.views[0].src)}" alt="${item.name}" width="${dims.w}" height="${dims.h}" loading="lazy">
        </span>
        <span class="product-info">
          <span class="product-title">${item.name}</span>
          <span class="product-subtitle">${item.subtitle}</span>
          <span class="product-price">${priceLabel}</span>
          <span class="product-cta-text">Elegir talla y ver detalle</span>
        </span>
      </button>`;
      })
      .join('');

    targetGrid.querySelectorAll('[data-product-id]').forEach((card) => {
      card.addEventListener('click', () => openProductModal(card.dataset.productId));
    });
  }

  /* 7. Page: uniformes.html */
  if (page === 'uniformes' && catalog) {
    const schoolsDirectory = document.getElementById('schoolsDirectory');
    const filterSchool = document.getElementById('filterSchool');
    const filterUse = document.getElementById('filterUse');
    const filterVariant = document.getElementById('filterVariant');
    const uniformsCount = document.getElementById('uniformsCount');
    const uniformsGrid = document.getElementById('uniformsGrid');

    const params = new URLSearchParams(window.location.search);
    const initialSchool = params.get('colegio') || 'all';
    const validSchool = catalog.SCHOOLS.some((s) => s.id === initialSchool)
      ? initialSchool
      : 'all';

    if (filterSchool) {
      catalog.SCHOOLS.forEach((school) => {
        const opt = document.createElement('option');
        opt.value = school.id;
        opt.textContent = school.name;
        filterSchool.appendChild(opt);
      });
      filterSchool.value = validSchool;
    }

    function renderUniforms() {
      const sVal = filterSchool ? filterSchool.value : 'all';
      const uVal = filterUse ? filterUse.value : 'all';
      const vVal = filterVariant ? filterVariant.value : 'all';

      const items = catalog.UNIFORMES.filter((item) => {
        if (sVal !== 'all' && item.schoolId !== sVal) return false;
        if (uVal !== 'all' && item.use !== uVal) return false;
        if (vVal !== 'all' && item.variant !== vVal) return false;
        return true;
      });

      if (uniformsCount) {
        uniformsCount.textContent =
          items.length === 1 ? '1 uniforme disponible' : `${items.length} uniformes disponibles`;
      }
      renderProductCards(uniformsGrid, items);
    }

    if (schoolsDirectory) {
      schoolsDirectory.innerHTML = catalog.SCHOOLS.map(
        (school, idx) => `
        <button type="button" class="school-card reveal-on-scroll" data-school-jump="${school.id}">
          <span class="school-thumb">
            <img src="${resolveAsset(school.thumb)}" alt="Uniforme escolar de ${school.name}" width="416" height="828"${idx >= 3 ? ' loading="lazy"' : ''}>
          </span>
          <span class="school-meta">
            <span class="school-name">${school.name}</span>
            <span class="school-detail">${school.level}</span>
            <span class="school-action">Ver uniformes y tallas</span>
          </span>
        </button>`
      ).join('');

      schoolsDirectory.querySelectorAll('[data-school-jump]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const id = btn.dataset.schoolJump;
          if (filterSchool) filterSchool.value = id;
          if (filterUse) filterUse.value = 'all';
          if (filterVariant) filterVariant.value = 'all';
          const url = new URL(window.location.href);
          url.searchParams.set('colegio', id);
          window.history.replaceState({}, '', url);
          renderUniforms();
          document.getElementById('tienda-uniformes')?.scrollIntoView({ behavior: 'smooth' });
        });
      });
    }

    [filterSchool, filterUse, filterVariant].forEach((el) => {
      if (el) {
        el.addEventListener('change', () => {
          if (el === filterSchool) {
            const url = new URL(window.location.href);
            if (filterSchool.value === 'all') url.searchParams.delete('colegio');
            else url.searchParams.set('colegio', filterSchool.value);
            window.history.replaceState({}, '', url);
          }
          renderUniforms();
        });
      }
    });

    renderUniforms();
  }

  /* 8. Page: promocion.html */
  if (page === 'promocion' && catalog) {
    const promoTabs = document.querySelectorAll('[data-promo-filter]');
    const promoCount = document.getElementById('promoCount');
    const promoGrid = document.getElementById('promoGrid');

    const params = new URLSearchParams(window.location.search);
    const paramTipo = params.get('tipo');
    let activePromo = paramTipo === 'casacas' || paramTipo === 'poleras' ? paramTipo : 'todos';

    function renderPromo() {
      promoTabs.forEach((tab) => {
        tab.setAttribute('aria-selected', String(tab.dataset.promoFilter === activePromo));
      });

      const items =
        activePromo === 'casacas'
          ? catalog.CASACAS
          : activePromo === 'poleras'
            ? catalog.POLERAS
            : [...catalog.CASACAS, ...catalog.POLERAS];

      if (promoCount) {
        promoCount.textContent =
          items.length === 1 ? '1 modelo disponible' : `${items.length} modelos disponibles`;
      }
      renderProductCards(promoGrid, items);
    }

    promoTabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        activePromo = tab.dataset.promoFilter;
        const url = new URL(window.location.href);
        if (activePromo === 'todos') url.searchParams.delete('tipo');
        else url.searchParams.set('tipo', activePromo);
        window.history.replaceState({}, '', url);
        renderPromo();
      });
    });

    renderPromo();
  }

  /* 9. Page: ternos.html */
  if (page === 'ternos' && catalog) {
    const ternosGrid = document.getElementById('ternosGrid');
    const ternosCount = document.getElementById('ternosCount');
    if (ternosCount) {
      ternosCount.textContent = `${catalog.TERNOS.length} modelos referenciales disponibles`;
    }
    renderProductCards(ternosGrid, catalog.TERNOS);
  }

  /* 10. Page: pedido.html (Checkout + Yape / Plin Payment Gateway) */
  if (page === 'pedido' && catalog) {
    const payCfg = catalog.PAYMENT_CONFIG || {
      titular: 'Confecciones Casusol',
      yapeNumber: '987 654 321',
      plinNumber: '987 654 321',
      whatsappNumber: '51987654321',
      yapeQrSrc: '',
      plinQrSrc: ''
    };

    const checkoutForm = document.getElementById('checkoutForm');
    const qName = document.getElementById('qName');
    const qPhone = document.getElementById('qPhone');
    const qDni = document.getElementById('qDni');
    const qDate = document.getElementById('qDate');
    const qAddress = document.getElementById('qAddress');
    const deliveryAddressGroup = document.getElementById('deliveryAddressGroup');
    const qNotes = document.getElementById('qNotes');
    const qOpCode = document.getElementById('qOpCode');
    const qVoucher = document.getElementById('qVoucher');
    const voucherPreviewBox = document.getElementById('voucherPreviewBox');
    const voucherPreviewImg = document.getElementById('voucherPreviewImg');
    const voucherFileNameEl = document.getElementById('voucherFileName');
    const removeVoucherBtn = document.getElementById('removeVoucherBtn');
    const formFeedback = document.getElementById('formFeedback');

    const payTabYape = document.getElementById('payTabYape');
    const payTabPlin = document.getElementById('payTabPlin');
    const payGatewayCard = document.getElementById('payGatewayCard');
    const payQrSlot = document.getElementById('payQrSlot');
    const payQrCaption = document.getElementById('payQrCaption');
    const payAmountLabel = document.getElementById('payAmountLabel');
    const payAmountNow = document.getElementById('payAmountNow');
    const payBalanceNote = document.getElementById('payBalanceNote');
    const payTitular = document.getElementById('payTitular');
    const payNumberLabel = document.getElementById('payNumberLabel');
    const payNumber = document.getElementById('payNumber');
    const payStep1 = document.getElementById('payStep1');
    const copyPayNumber = document.getElementById('copyPayNumber');
    const copyPayStatus = document.getElementById('copyPayStatus');

    const previewName = document.getElementById('previewName');
    const previewPhone = document.getElementById('previewPhone');
    const previewDelivery = document.getElementById('previewDelivery');
    const previewDate = document.getElementById('previewDate');
    const previewPayMethod = document.getElementById('previewPayMethod');
    const previewPayPlan = document.getElementById('previewPayPlan');
    const previewSubtotal = document.getElementById('previewSubtotal');
    const previewPayNow = document.getElementById('previewPayNow');
    const previewBalanceRow = document.getElementById('previewBalanceRow');
    const previewBalance = document.getElementById('previewBalance');
    const previewNotes = document.getElementById('previewNotes');

    const orderConfirmDialog = document.getElementById('orderConfirmDialog');
    const confirmClose = document.getElementById('confirmClose');
    const confirmOrderCode = document.getElementById('confirmOrderCode');
    const confirmSummary = document.getElementById('confirmSummary');
    const confirmVoucherWrap = document.getElementById('confirmVoucherWrap');
    const confirmVoucherImg = document.getElementById('confirmVoucherImg');
    const confirmVoucherHint = document.getElementById('confirmVoucherHint');
    const confirmWhatsappBtn = document.getElementById('confirmWhatsappBtn');
    const confirmShareBtn = document.getElementById('confirmShareBtn');
    const confirmCopyImageBtn = document.getElementById('confirmCopyImageBtn');
    const confirmCopyBtn = document.getElementById('confirmCopyBtn');
    const confirmCopyStatus = document.getElementById('confirmCopyStatus');

    attachDialogLightDismissFallback(orderConfirmDialog);

    let payMethod = 'yape';
    let payPlan = 'total';
    let deliveryMode = 'tienda';
    let voucherDataUrl = '';
    let voucherFileName = '';
    let voucherFile = null;
    let voucherPngBlob = null;
    let lastOrderCode = '';
    let lastReceiptText = '';

    function imageToPngBlob(dataUrl) {
      return new Promise((resolve) => {
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement('canvas');
          canvas.width = img.naturalWidth || img.width;
          canvas.height = img.naturalHeight || img.height;
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            resolve(null);
            return;
          }
          ctx.drawImage(img, 0, 0);
          canvas.toBlob((blob) => resolve(blob), 'image/png');
        };
        img.onerror = () => resolve(null);
        img.src = dataUrl;
      });
    }

    async function copyVoucherImageToClipboard() {
      if (!voucherPngBlob || !navigator.clipboard || typeof ClipboardItem === 'undefined') {
        return false;
      }
      try {
        await navigator.clipboard.write([
          new ClipboardItem({ 'image/png': voucherPngBlob })
        ]);
        return true;
      } catch {
        return false;
      }
    }

    function buildBrandQrSvg(method) {
      const accent = method === 'yape' ? '#742284' : '#148C8A';
      const label = method === 'yape' ? 'YAPE' : 'PLIN';
      return `<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Código QR referencial para ${label}">
        <rect width="120" height="120" fill="#FFFFFF"/>
        <rect x="8" y="8" width="32" height="32" rx="4" fill="none" stroke="${accent}" stroke-width="6"/>
        <rect x="17" y="17" width="14" height="14" rx="2" fill="${accent}"/>
        <rect x="80" y="8" width="32" height="32" rx="4" fill="none" stroke="${accent}" stroke-width="6"/>
        <rect x="89" y="17" width="14" height="14" rx="2" fill="${accent}"/>
        <rect x="8" y="80" width="32" height="32" rx="4" fill="none" stroke="${accent}" stroke-width="6"/>
        <rect x="17" y="89" width="14" height="14" rx="2" fill="${accent}"/>
        <rect x="48" y="10" width="7" height="7" fill="#17324D"/>
        <rect x="62" y="10" width="7" height="7" fill="#17324D"/>
        <rect x="55" y="20" width="7" height="7" fill="#17324D"/>
        <rect x="48" y="30" width="7" height="7" fill="#17324D"/>
        <rect x="62" y="30" width="7" height="7" fill="#17324D"/>
        <rect x="10" y="48" width="7" height="7" fill="#17324D"/>
        <rect x="24" y="48" width="7" height="7" fill="#17324D"/>
        <rect x="17" y="60" width="7" height="7" fill="#17324D"/>
        <rect x="31" y="60" width="7" height="7" fill="#17324D"/>
        <rect x="82" y="48" width="7" height="7" fill="#17324D"/>
        <rect x="96" y="48" width="7" height="7" fill="#17324D"/>
        <rect x="105" y="58" width="7" height="7" fill="#17324D"/>
        <rect x="84" y="62" width="14" height="7" fill="#17324D"/>
        <rect x="48" y="82" width="7" height="7" fill="#17324D"/>
        <rect x="62" y="82" width="7" height="7" fill="#17324D"/>
        <rect x="48" y="96" width="14" height="7" fill="#17324D"/>
        <rect x="74" y="82" width="7" height="14" fill="#17324D"/>
        <rect x="88" y="96" width="14" height="7" fill="#17324D"/>
        <rect x="103" y="82" width="9" height="9" fill="#17324D"/>
        <rect x="103" y="102" width="9" height="9" fill="${accent}"/>
        <rect x="72" y="103" width="12" height="8" fill="#17324D"/>
        <rect x="39" y="44" width="42" height="30" rx="6" fill="${accent}"/>
        <text x="60" y="64" text-anchor="middle" fill="#FFFFFF" font-family="Outfit, sans-serif" font-size="13" font-weight="700">${label}</text>
      </svg>`;
    }

    function formatDateEs(isoDate) {
      if (!isoDate) return 'A coordinar en tienda';
      const [y, m, d] = isoDate.split('-');
      return y && m && d ? `${d}/${m}/${y}` : isoDate;
    }

    function getPaymentAmounts() {
      const subtotal = getTotalAmount();
      const payNow = payPlan === 'adelanto' ? Math.round(subtotal * 50) / 100 : subtotal;
      const balance = Math.max(0, Math.round((subtotal - payNow) * 100) / 100);
      return { subtotal, payNow, balance };
    }

    function renderPaymentGateway() {
      const isYape = payMethod === 'yape';
      const label = isYape ? 'Yape' : 'Plin';
      const activeNumber = isYape ? payCfg.yapeNumber : payCfg.plinNumber;
      const activeQr = isYape ? payCfg.yapeQrSrc : payCfg.plinQrSrc;
      const { subtotal, payNow, balance } = getPaymentAmounts();

      if (payTabYape) payTabYape.setAttribute('aria-selected', String(isYape));
      if (payTabPlin) payTabPlin.setAttribute('aria-selected', String(!isYape));
      if (payGatewayCard) {
        payGatewayCard.classList.toggle('is-yape', isYape);
        payGatewayCard.classList.toggle('is-plin', !isYape);
      }

      if (payQrSlot) {
        payQrSlot.innerHTML = activeQr
          ? `<img src="${activeQr}" alt="Código QR ${label} de ${payCfg.titular}">`
          : buildBrandQrSvg(payMethod);
      }
      if (payQrCaption) payQrCaption.textContent = `Escanea desde ${label}`;
      if (payAmountLabel) payAmountLabel.textContent = `Monto a transferir por ${label}`;
      if (payAmountNow) payAmountNow.textContent = formatPEN(payNow);
      if (payBalanceNote) {
        payBalanceNote.hidden = balance <= 0;
        payBalanceNote.textContent = `Saldo pendiente al recoger o recibir: ${formatPEN(balance)}`;
      }
      if (payTitular) payTitular.textContent = payCfg.titular;
      if (payNumberLabel) payNumberLabel.textContent = `Número ${label}`;
      if (payNumber) payNumber.textContent = activeNumber;
      if (payStep1) payStep1.textContent = `Abre ${label} y escanea el código QR o ingresa el número.`;

      if (previewPayMethod) previewPayMethod.textContent = label;
      if (previewPayPlan) {
        previewPayPlan.textContent = payPlan === 'adelanto' ? 'Adelanto (50 %)' : 'Pago total (100 %)';
      }
      if (previewSubtotal) previewSubtotal.textContent = formatPEN(subtotal);
      if (previewPayNow) previewPayNow.textContent = formatPEN(payNow);
      if (previewBalanceRow) previewBalanceRow.hidden = balance <= 0;
      if (previewBalance) previewBalance.textContent = formatPEN(balance);
    }

    function updateOrderPreview() {
      if (previewName) previewName.textContent = qName?.value.trim() || 'Por completar';
      if (previewPhone) previewPhone.textContent = qPhone?.value.trim() || 'Por completar';
      if (previewDelivery) {
        previewDelivery.textContent =
          deliveryMode === 'envio'
            ? qAddress?.value.trim()
              ? `Envío: ${qAddress.value.trim()}`
              : 'Envío en Lima (por completar)'
            : 'Recojo en tienda (SJM)';
      }
      if (previewDate) previewDate.textContent = formatDateEs(qDate?.value);
      if (previewNotes) previewNotes.textContent = qNotes?.value.trim() || 'Sin indicaciones adicionales';
    }

    onCartChanged = () => {
      renderPaymentGateway();
    };

    [payTabYape, payTabPlin].forEach((tab) => {
      if (!tab) return;
      tab.addEventListener('click', () => {
        payMethod = tab.dataset.payMethod === 'plin' ? 'plin' : 'yape';
        if (copyPayStatus) copyPayStatus.textContent = '';
        renderPaymentGateway();
      });
    });

    document.querySelectorAll('input[name="payPlan"]').forEach((radio) => {
      radio.addEventListener('change', () => {
        payPlan = radio.value === 'adelanto' ? 'adelanto' : 'total';
        renderPaymentGateway();
      });
    });

    document.querySelectorAll('input[name="deliveryMode"]').forEach((radio) => {
      radio.addEventListener('change', () => {
        deliveryMode = radio.value === 'envio' ? 'envio' : 'tienda';
        if (deliveryAddressGroup) deliveryAddressGroup.hidden = deliveryMode !== 'envio';
        updateOrderPreview();
      });
    });

    if (copyPayNumber) {
      copyPayNumber.addEventListener('click', async () => {
        const rawNumber = payMethod === 'yape' ? payCfg.yapeNumber : payCfg.plinNumber;
        const cleanDigits = rawNumber.replace(/\s+/g, '');
        try {
          if (navigator.clipboard && navigator.clipboard.writeText) {
            await navigator.clipboard.writeText(cleanDigits);
          }
          if (copyPayStatus) {
            copyPayStatus.textContent = `Número ${payMethod === 'yape' ? 'Yape' : 'Plin'} copiado: ${rawNumber}`;
          }
        } catch {
          if (copyPayStatus) copyPayStatus.textContent = `Número: ${rawNumber}`;
        }
      });
    }

    if (qVoucher) {
      qVoucher.addEventListener('change', () => {
        const file = qVoucher.files && qVoucher.files[0];
        if (!file) return;
        voucherFile = file;
        voucherPngBlob = null;
        const reader = new FileReader();
        reader.onload = async () => {
          voucherDataUrl = typeof reader.result === 'string' ? reader.result : '';
          voucherFileName = file.name;
          if (voucherPreviewImg) voucherPreviewImg.src = voucherDataUrl;
          if (voucherFileNameEl) voucherFileNameEl.textContent = voucherFileName;
          if (voucherPreviewBox) voucherPreviewBox.hidden = false;
          voucherPngBlob = await imageToPngBlob(voucherDataUrl);
        };
        reader.readAsDataURL(file);
      });
    }

    if (removeVoucherBtn) {
      removeVoucherBtn.addEventListener('click', () => {
        voucherDataUrl = '';
        voucherFileName = '';
        voucherFile = null;
        voucherPngBlob = null;
        if (qVoucher) qVoucher.value = '';
        if (voucherPreviewImg) voucherPreviewImg.src = '';
        if (voucherPreviewBox) voucherPreviewBox.hidden = true;
      });
    }

    [qName, qPhone, qDate, qAddress, qNotes].forEach((field) => {
      if (!field) return;
      field.addEventListener('input', updateOrderPreview);
      field.addEventListener('change', updateOrderPreview);
    });

    if (confirmClose && orderConfirmDialog) {
      confirmClose.addEventListener('click', () => orderConfirmDialog.close());
    }

    if (confirmWhatsappBtn) {
      confirmWhatsappBtn.addEventListener('click', async () => {
        if (!voucherPngBlob) return;
        const copied = await copyVoucherImageToClipboard();
        if (confirmCopyStatus) {
          confirmCopyStatus.textContent = copied
            ? 'WhatsApp abierto con tu orden y captura copiada al portapapeles. Pega la imagen en el chat con Ctrl + V.'
            : 'WhatsApp abierto con tu orden. Adjunta tu captura directamente en el chat.';
        }
      });
    }

    if (confirmCopyImageBtn) {
      confirmCopyImageBtn.addEventListener('click', async () => {
        const copied = await copyVoucherImageToClipboard();
        if (confirmCopyStatus) {
          confirmCopyStatus.textContent = copied
            ? 'Imagen del comprobante copiada. Pégala en WhatsApp con Ctrl + V.'
            : 'Tu navegador no permite copiar la imagen automáticamente. Adjúntala desde tu carpeta o galería.';
        }
      });
    }

    if (confirmShareBtn) {
      confirmShareBtn.addEventListener('click', async () => {
        if (!voucherFile || !navigator.share) return;
        try {
          await navigator.share({
            files: [voucherFile],
            title: `Orden ${lastOrderCode}`,
            text: lastReceiptText
          });
        } catch (err) {
          if (err && err.name === 'AbortError') return;
          if (confirmCopyStatus) {
            confirmCopyStatus.textContent = 'No se pudo compartir directamente. Usa Enviar por WhatsApp y pega la captura.';
          }
        }
      });
    }

    if (confirmCopyBtn) {
      confirmCopyBtn.addEventListener('click', async () => {
        if (!lastReceiptText) return;
        try {
          if (navigator.clipboard && navigator.clipboard.writeText) {
            await navigator.clipboard.writeText(lastReceiptText);
            if (confirmCopyStatus) confirmCopyStatus.textContent = 'Texto de la orden copiado al portapapeles.';
          }
        } catch {
          if (confirmCopyStatus) confirmCopyStatus.textContent = 'Constancia lista para compartir.';
        }
      });
    }

    if (checkoutForm) {
      checkoutForm.addEventListener('submit', (event) => {
        event.preventDefault();
        if (!cart.length) {
          formFeedback.classList.add('is-error');
          formFeedback.textContent = 'Agrega al menos una prenda a tu carrito antes de confirmar el pago.';
          return;
        }

        const nameVal = qName.value.trim();
        const phoneVal = qPhone.value.trim();
        const opCodeVal = qOpCode.value.trim();
        const addressVal = qAddress ? qAddress.value.trim() : '';

        if (!nameVal || !phoneVal) {
          formFeedback.classList.add('is-error');
          formFeedback.textContent = 'Completa tu nombre y teléfono para continuar.';
          (!nameVal ? qName : qPhone).focus();
          return;
        }

        if (deliveryMode === 'envio' && !addressVal) {
          formFeedback.classList.add('is-error');
          formFeedback.textContent = 'Indica tu dirección y distrito para el envío en Lima.';
          qAddress?.focus();
          return;
        }

        if (opCodeVal.length < 4) {
          formFeedback.classList.add('is-error');
          formFeedback.textContent = 'Ingresa el código de operación de tu transferencia Yape o Plin.';
          qOpCode.focus();
          return;
        }

        formFeedback.classList.remove('is-error');
        formFeedback.textContent = '';

        const { subtotal, payNow, balance } = getPaymentAmounts();
        const methodLabel = payMethod === 'yape' ? 'Yape' : 'Plin';
        const planLabel = payPlan === 'adelanto' ? 'Adelanto (50 %)' : 'Pago total (100 %)';
        const orderCode = `CS-${new Date().getFullYear()}-${String(Math.floor(1000 + Math.random() * 9000))}`;
        const dniVal = qDni ? qDni.value.trim() : '';
        const deliveryLabel =
          deliveryMode === 'envio' ? `Envío en Lima (${addressVal})` : 'Recojo en tienda (SJM)';

        const itemsLines = cart.map((item) => {
          const lineTotal = resolveUnitPrice(item) * item.qty;
          return `- ${item.name} | Talla ${item.size}${item.option ? ` | ${item.option}` : ''} | x${item.qty} (${formatPEN(lineTotal)})${item.custom ? ` | Detalle: ${item.custom}` : ''}`;
        });

        lastOrderCode = orderCode;
        lastReceiptText = [
          `Orden registrada ${orderCode} · Confecciones Casusol`,
          `Cliente: ${nameVal}${dniVal ? ` (DNI: ${dniVal})` : ''}`,
          `Teléfono: ${phoneVal}`,
          `Entrega: ${deliveryLabel}`,
          `Fecha objetivo: ${formatDateEs(qDate?.value)}`,
          '',
          `Pago: ${methodLabel} · ${planLabel}`,
          `Código de operación: ${opCodeVal}`,
          `Monto abonado: ${formatPEN(payNow)}`,
          balance > 0 ? `Saldo pendiente: ${formatPEN(balance)}` : 'Saldo pendiente: S/ 0.00',
          `Total orden: ${formatPEN(subtotal)}`,
          voucherFileName ? 'Comprobante: adjunto mi captura a continuación en este chat.' : '',
          '',
          'Prendas:',
          ...itemsLines,
          qNotes?.value.trim() ? `\nIndicaciones: ${qNotes.value.trim()}` : ''
        ]
          .filter(Boolean)
          .join('\n');

        try {
          localStorage.setItem(
            'casusol_last_order_v1',
            JSON.stringify({
              orderCode,
              methodLabel,
              opCodeVal,
              subtotal,
              payNow,
              balance,
              date: new Date().toISOString()
            })
          );
        } catch {
          /* ignore storage errors */
        }

        if (confirmOrderCode) confirmOrderCode.textContent = orderCode;
        if (confirmSummary) {
          confirmSummary.innerHTML = [
            ['Cliente', nameVal],
            ['Método de pago', `${methodLabel} (${planLabel})`],
            ['Código de operación', opCodeVal],
            ['Monto abonado', formatPEN(payNow)],
            ['Saldo pendiente', formatPEN(balance)],
            ['Total orden', formatPEN(subtotal)],
            ['Entrega', deliveryLabel]
          ]
            .map(([dt, dd]) => `<div class="order-line"><dt>${dt}</dt><dd>${dd}</dd></div>`)
            .join('');
        }

        if (confirmVoucherWrap && confirmVoucherImg) {
          if (voucherDataUrl) {
            confirmVoucherImg.src = voucherDataUrl;
            confirmVoucherWrap.hidden = false;
          } else {
            confirmVoucherWrap.hidden = true;
            confirmVoucherImg.src = '';
          }
        }

        const hasVoucherFile = Boolean(voucherFile && voucherDataUrl);
        if (confirmVoucherHint) {
          confirmVoucherHint.hidden = !hasVoucherFile;
          if (hasVoucherFile) {
            confirmVoucherHint.textContent =
              'WhatsApp solo precarga texto mediante enlace. Al pulsar Enviar por WhatsApp copiamos automáticamente tu captura para que solo la pegues en el chat con Ctrl + V.';
          }
        }
        if (confirmCopyImageBtn) {
          confirmCopyImageBtn.hidden = !hasVoucherFile;
        }
        if (confirmShareBtn) {
          let canShareFile = false;
          try {
            canShareFile = Boolean(
              hasVoucherFile &&
                navigator.share &&
                navigator.canShare &&
                navigator.canShare({ files: [voucherFile] })
            );
          } catch {
            canShareFile = false;
          }
          confirmShareBtn.hidden = !canShareFile;
        }

        if (confirmWhatsappBtn) {
          confirmWhatsappBtn.href = `https://wa.me/${payCfg.whatsappNumber}?text=${encodeURIComponent(lastReceiptText)}`;
        }
        if (confirmCopyStatus) confirmCopyStatus.textContent = '';

        orderConfirmDialog?.showModal();
      });
    }

    updateOrderPreview();
    renderPaymentGateway();
  }

  renderCart();
})();
