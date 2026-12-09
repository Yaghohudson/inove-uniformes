(function () {
  const CART_KEY = 'inove_cart_v1';
  const WISHLIST_KEY = 'inove_wishlist_v1';
  const USER_KEY = 'inove_customer_user_v1';
  const FREE_SHIPPING_GOAL = 299;
  let memoryCart = [];
  let memoryWishlist = [];

  function cfg() {
    return window.StoreData ? window.StoreData.getConfig() : window.STORE_CONFIG || { brandName: 'INOVE' };
  }

  function products() {
    return window.StoreData ? window.StoreData.getProducts() : window.STORE_PRODUCTS || [];
  }

  function formatBRL(value) {
    return 'R$ ' + Number(value).toFixed(2).replace('.', ',');
  }

  function getCart() {
    try {
      const raw = localStorage.getItem(CART_KEY);
      return raw ? JSON.parse(raw) : memoryCart;
    } catch {
      return memoryCart;
    }
  }

  function saveCart(items) {
    memoryCart = items;
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(items));
    } catch {}
    updateCartBadge();
    renderCartDrawer();
  }

  function getWishlist() {
    try {
      const raw = localStorage.getItem(WISHLIST_KEY);
      return raw ? JSON.parse(raw) : memoryWishlist;
    } catch {
      return memoryWishlist;
    }
  }

  function toggleWishlist(productId, btnEl) {
    let list = getWishlist();
    if (list.includes(productId)) {
      list = list.filter((id) => id !== productId);
      if (btnEl) btnEl.classList.remove('liked');
    } else {
      list.push(productId);
      if (btnEl) btnEl.classList.add('liked');
      window.PixelTracker?.track('AddToWishlist', { content_name: productId });
    }
    memoryWishlist = list;
    try {
      localStorage.setItem(WISHLIST_KEY, JSON.stringify(list));
    } catch {}
  }

  function addToCart(product, colorName, size, qty = 1, openUpsellModalInstead = false) {
    const cart = getCart();
    const key = `${product.id}__${colorName}__${size}`;
    const existing = cart.find((item) => item.key === key);
    if (existing) {
      existing.qty += qty;
    } else {
      const colorObj = (product.colors || []).find((c) => c.name === colorName) || (product.colors || [])[0];
      cart.push({
        key,
        id: product.id,
        name: product.name,
        pricePix: product.pricePix,
        priceCard: product.priceCard,
        color: colorName,
        size,
        qty,
        image: colorObj && colorObj.images && colorObj.images[0] ? colorObj.images[0] : product.image
      });
    }
    saveCart(cart);
    window.PixelTracker?.track('AddToCart', {
      content_name: `${product.name} (${colorName} / Tam ${size})`,
      value: product.pricePix * qty,
      currency: 'BRL'
    });

    if (openUpsellModalInstead) {
      openAddedUpsellModal(product);
    } else {
      openCartDrawer();
    }
  }

  function changeCartQty(key, delta) {
    let cart = getCart();
    cart = cart
      .map((item) => (item.key === key ? { ...item, qty: item.qty + delta } : item))
      .filter((item) => item.qty > 0);
    saveCart(cart);
  }

  function removeCartItem(key) {
    const cart = getCart().filter((item) => item.key !== key);
    saveCart(cart);
  }

  function updateCartBadge() {
    const total = getCart().reduce((sum, i) => sum + i.qty, 0);
    document.querySelectorAll('[data-cart-count]').forEach((el) => {
      el.textContent = total;
      el.style.display = total > 0 ? 'flex' : 'none';
    });
  }

  function openCartDrawer() {
    closeAllOverlays();
    document.getElementById('cart-drawer')?.classList.add('open');
    document.getElementById('global-backdrop')?.classList.add('open');
    renderCartDrawer();
  }

  function closeAllOverlays() {
    document.getElementById('cart-drawer')?.classList.remove('open');
    document.getElementById('mobile-nav-drawer')?.classList.remove('open');
    document.querySelectorAll('.modal-box').forEach((m) => m.classList.remove('open'));
    document.getElementById('global-backdrop')?.classList.remove('open');
  }

  function openModal(id) {
    closeAllOverlays();
    document.getElementById(id)?.classList.add('open');
    document.getElementById('global-backdrop')?.classList.add('open');
  }

  function buildWhatsAppUrl(message) {
    const phone = cfg().whatsappNumber || '5511999999999';
    return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
  }

  function openAddedUpsellModal(addedProduct) {
    const container = document.getElementById('upsell-modal-cards');
    if (container) {
      const suggestions = products().filter((p) => p.id !== addedProduct.id).slice(0, 3);
      container.innerHTML = suggestions
        .map(
          (p) => `
        <div style="border:1px solid var(--border);border-radius:10px;padding:10px;text-align:center;background:#fff;">
          <a href="produto.html?id=${encodeURIComponent(p.id)}">
            <img src="${p.image}" alt="${p.name}" style="width:100%;aspect-ratio:3/4;object-fit:cover;border-radius:8px;margin-bottom:6px;" />
          </a>
          <div style="font-size:12px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${p.name}</div>
          <div style="font-size:13px;font-weight:800;margin:4px 0;">${formatBRL(p.pricePix)}</div>
          <button type="button" data-upsell-add="${p.id}" class="btn-outline-pill" style="padding:5px 12px;font-size:11px;width:100%;justify-content:center;">+ Levar junto</button>
        </div>`
        )
        .join('');
      container.querySelectorAll('[data-upsell-add]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const item = products().find((x) => x.id === btn.dataset.upsellAdd);
          if (item) {
            addToCart(item, item.colors?.[0]?.name || 'Padrão', item.sizes?.[1] || 'M', 1, false);
          }
        });
      });
    }
    openModal('added-upsell-modal');
  }

  function renderCartDrawer() {
    const body = document.getElementById('cart-items-container');
    const totalEl = document.getElementById('cart-total-pix');
    const installmentEl = document.getElementById('cart-installment-note');
    const shippingText = document.getElementById('shipping-progress-text');
    const shippingBar = document.getElementById('shipping-bar-fill');
    const waBtn = document.getElementById('cart-whatsapp-btn');
    const checkoutLink = document.getElementById('cart-go-checkout');
    if (!body) return;

    const cart = getCart();
    const subtotal = cart.reduce((sum, i) => sum + i.pricePix * i.qty, 0);
    const subtotalCard = cart.reduce((sum, i) => sum + (i.priceCard || i.pricePix) * i.qty, 0);

    if (shippingText && shippingBar) {
      if (subtotal >= FREE_SHIPPING_GOAL) {
        shippingText.textContent = 'Parabéns! Você garantiu Frete Grátis ou entrega na escola.';
        shippingBar.style.width = '100%';
      } else {
        const missing = FREE_SHIPPING_GOAL - subtotal;
        shippingText.textContent = `Faltam ${formatBRL(missing)} para ganhar Frete Grátis`;
        shippingBar.style.width = `${Math.min(100, (subtotal / FREE_SHIPPING_GOAL) * 100)}%`;
      }
    }

    if (!cart.length) {
      body.innerHTML = `
        <div style="text-align:center;padding:34px 12px;color:var(--text-muted);">
          <p style="font-size:16px;font-weight:700;color:var(--text);margin-bottom:14px;">Sua sacola está vazia :(</p>
          <a href="catalogo.html" class="btn-outline-pill" style="justify-content:center;width:100%;margin-bottom:10px;">Escolher Uniformes</a>
        </div>
      `;
      if (totalEl) totalEl.textContent = 'R$ 0,00';
      if (installmentEl) installmentEl.textContent = '';
      if (waBtn) waBtn.style.display = 'none';
      if (checkoutLink) checkoutLink.style.display = 'none';
      return;
    }

    if (waBtn) waBtn.style.display = 'inline-flex';
    if (checkoutLink) checkoutLink.style.display = 'inline-flex';

    const itemsHtml = cart
      .map(
        (item) => `
      <div class="cart-item">
        <img src="${item.image}" alt="${item.name}" />
        <div style="display:flex;flex-direction:column;justify-content:space-between;gap:6px;">
          <div style="display:flex;justify-content:space-between;gap:8px;align-items:start;">
            <div>
              <div style="font-size:13px;font-weight:700;">${item.name}</div>
              <div style="font-size:12px;color:var(--text-muted);">Cor: ${item.color} • Tam ${item.size}</div>
            </div>
            <button type="button" data-remove-key="${item.key}" title="Remover" style="color:var(--text-muted);font-size:16px;">🗑</button>
          </div>
          <div style="display:flex;align-items:center;justify-content:space-between;">
            <div class="qty-control">
              <button type="button" data-qty-key="${item.key}" data-delta="-1">−</button>
              <span>${item.qty}</span>
              <button type="button" data-qty-key="${item.key}" data-delta="1">+</button>
            </div>
            <strong style="font-size:14px;">${formatBRL(item.pricePix * item.qty)}</strong>
          </div>
        </div>
      </div>`
      )
      .join('');

    const bumpProds = products().filter((p) => !cart.some((c) => c.id === p.id)).slice(0, 2);
    const bumpHtml = bumpProds.length
      ? `
      <div class="leve-junto-box">
        <div style="font-size:12px;font-weight:800;text-transform:uppercase;letter-spacing:0.05em;color:var(--text);margin-bottom:6px;">
          Complete o Kit (Leve Junto)
        </div>
        ${bumpProds
          .map(
            (bp) => `
          <div class="leve-junto-item">
            <img src="${bp.image}" alt="${bp.name}" style="width:42px;height:54px;object-fit:cover;border-radius:6px;" />
            <div style="flex:1;min-width:0;">
              <div style="font-size:12px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${bp.name}</div>
              <div style="font-size:12px;color:var(--text-muted);">${formatBRL(bp.pricePix)}</div>
            </div>
            <button type="button" data-bump-id="${bp.id}" class="btn-sage-pill" style="padding:6px 12px;font-size:11px;">Adicionar</button>
          </div>`
          )
          .join('')}
      </div>`
      : '';

    body.innerHTML = itemsHtml + bumpHtml;

    body.querySelectorAll('[data-qty-key]').forEach((btn) => {
      btn.addEventListener('click', () => changeCartQty(btn.dataset.qtyKey, Number(btn.dataset.delta)));
    });
    body.querySelectorAll('[data-remove-key]').forEach((btn) => {
      btn.addEventListener('click', () => removeCartItem(btn.dataset.removeKey));
    });
    body.querySelectorAll('[data-bump-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const bp = products().find((p) => p.id === btn.dataset.bumpId);
        if (bp) addToCart(bp, bp.colors?.[0]?.name || 'Padrão', 'M', 1, false);
      });
    });

    if (totalEl) totalEl.textContent = formatBRL(subtotal);
    if (installmentEl) installmentEl.textContent = `ou em até 6x de ${formatBRL(subtotalCard / 6)} nos cartões`;

    if (waBtn) {
      const lines = cart.map(
        (i) => `• ${i.qty}x ${i.name} (Cor: ${i.color}, Tam: ${i.size}) - ${formatBRL(i.pricePix * i.qty)}`
      );
      const msg = `Olá, equipe ${cfg().brandName}! Gostaria de finalizar meu pedido de uniformes:\n\n${lines.join('\n')}\n\nTotal no Pix: ${formatBRL(subtotal)}`;
      waBtn.onclick = () => {
        window.PixelTracker?.track('InitiateCheckout', { value: subtotal, currency: 'BRL', method: 'WhatsApp' });
        window.open(buildWhatsAppUrl(msg), '_blank', 'noopener');
      };
    }
  }

  function renderProductCard(product) {
    const wishlist = getWishlist();
    const isLiked = wishlist.includes(product.id);
    const badgesHtml = (product.badges || [])
      .map((b) => `<span class="pill-badge ${b.tone === 'lilac' ? 'lilac' : ''}">${b.text}</span>`)
      .join('');
    const oldHtml = product.oldPrice
      ? `<span class="product-old-price">${formatBRL(product.oldPrice)}</span>`
      : '';
    const installmentVal = formatBRL((product.priceCard || product.pricePix) / 6);
    const secondGalleryImg = product.colors?.[0]?.images?.[1] || '';
    const backImg = product.backImage || (secondGalleryImg && secondGalleryImg !== product.image ? secondGalleryImg : '');
    const hasBack = Boolean(backImg && backImg !== product.image);
    const backImgHtml = hasBack
      ? `<img class="img-back" src="${backImg}" alt="${product.name} - costas" decoding="async" />`
      : '';

    return `
      <article class="product-card${hasBack ? ' has-back-img' : ''}" data-product-name="${product.name.toLowerCase()} ${(product.category || '').toLowerCase()}">
        <div class="product-thumb-wrap editable-media-wrap">
          <div class="product-badges">${badgesHtml}</div>
          <button type="button" class="wishlist-btn ${isLiked ? 'liked' : ''}" aria-label="Favoritar" data-wish-id="${product.id}">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
            </svg>
          </button>
          <div class="editor-media-overlay">
            <button type="button" class="editor-pill-action" data-edit-prod-photo="${product.id}">📷 Foto Frente</button>
            <button type="button" class="editor-pill-action" data-edit-prod-back="${product.id}">📷 Foto Costas</button>
            <button type="button" class="editor-pill-action light" data-edit-prod-full="${product.id}">✏️ Editar peça</button>
            <a href="produto.html?id=${encodeURIComponent(product.id)}" class="editor-pill-action light">↗ Ver página</a>
          </div>
          <a href="produto.html?id=${encodeURIComponent(product.id)}" style="display:block;width:100%;height:100%;position:relative;">
            <img class="img-front" src="${product.image}" alt="${product.name}" loading="lazy" />
            ${backImgHtml}
          </a>
        </div>
        <a href="produto.html?id=${encodeURIComponent(product.id)}" class="product-title">${product.name}</a>
        <div>
          ${oldHtml}
          <span class="product-pix-price">${formatBRL(product.pricePix)}</span>
          <span class="product-pix-label">via Pix</span>
        </div>
        <div class="product-installment">ou até 6x de ${installmentVal} • Sob consulta p/ lote</div>
      </article>
    `;
  }

  function injectSharedShellMarkup() {
    const config = cfg();
    const linesList = Array.from(
      new Set(products().map((p) => p.collection).filter(Boolean).concat(['Escolar Tradicional', 'Corporativo & Empresas', 'Dry-Fit Esportivo', 'Inverno & Moletons', 'Estamparia Personalizada']))
    );

    const headerSlot = document.getElementById('shared-header-slot');
    if (headerSlot) {
      headerSlot.innerHTML = `
        <div class="announcement-bar">
          <div class="announcement-inner">
            <button type="button" id="announcement-prev" class="announcement-arrow" aria-label="Aviso anterior">‹</button>
            <div id="announcement-text" class="announcement-text">Volta às Aulas 2027: Kits Escolares com condições especiais</div>
            <button type="button" id="announcement-next" class="announcement-arrow" aria-label="Próximo aviso">›</button>
          </div>
        </div>

        <header class="site-header" id="main-site-header">
          <div class="container">
            <div class="header-inner">
              <button type="button" id="mobile-menu-open" class="icon-btn mobile-menu-btn" aria-label="Abrir menu">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <line x1="3" y1="6" x2="21" y2="6" /><line x1="3" y1="12" x2="21" y2="12" /><line x1="3" y1="18" x2="21" y2="18" />
                </svg>
              </button>

              <a href="index.html" class="brand-wordmark" aria-label="Inove — Confecção e Estamparia">
                <span class="brand-text-stack">
                  <img src="assets/images/inove-assinatura.png?v=20261209b" alt="Inove" class="brand-signature-img" data-brand-name />
                  <small>${config.tagline || 'Confecção e Estamparia'}</small>
                </span>
              </a>

              <nav class="main-nav" aria-label="Menu principal">
                <div class="nav-item-wrap" data-mega-trigger="mega-produtos">
                  <a href="catalogo.html">Uniformes</a>
                </div>
                <div class="nav-item-wrap">
                  <a href="catalogo.html?esp=mais-vendidos">Mais Pedidos</a>
                </div>
                <div class="nav-item-wrap">
                  <a href="conjuntos.html">Kits Prontos</a>
                </div>
                <div class="nav-item-wrap">
                  <a href="catalogo.html?esp=lancamentos">Volta às Aulas</a>
                </div>
                <div class="nav-item-wrap">
                  <a href="catalogo.html?cat=Uniforme%20Corporativo">Empresas</a>
                </div>
                <div class="nav-item-wrap" data-mega-trigger="mega-colecoes">
                  <button type="button" class="nav-trigger-btn">Linhas</button>
                </div>
                <div class="nav-item-wrap">
                  <a href="landing.html" class="nav-lp-pill">Orçamento Rápido</a>
                </div>
              </nav>

              <div class="header-actions">
                <form id="header-search-form" class="header-inline-search">
                  <input id="site-search-input" type="search" placeholder="Buscar uniforme..." />
                </form>
                <button type="button" id="search-toggle-btn" class="icon-btn" aria-label="Buscar uniformes">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
                  </svg>
                </button>
                <button type="button" id="open-wishlist-btn" class="icon-btn" aria-label="Favoritos">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                  </svg>
                </button>
                <button type="button" id="open-account-btn" class="icon-btn" aria-label="Minha Conta">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" />
                  </svg>
                </button>
                <button type="button" id="open-cart-btn" class="icon-btn" aria-label="Abrir sacola">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
                    <line x1="3" y1="6" x2="21" y2="6" />
                    <path d="M16 10a4 4 0 0 1-8 0" />
                  </svg>
                  <span data-cart-count class="cart-badge" style="display:none;">0</span>
                </button>
              </div>
            </div>
          </div>

          <div id="mega-produtos" class="mega-menu-panel">
            <div class="container">
              <div class="mega-menu-list">
                <a href="catalogo.html?cat=Camisetas">Camisetas Escolares &amp; Dry-Fit</a>
                <a href="catalogo.html?cat=Camisas%20Polo">Camisas Polo (Escolar / Empresa)</a>
                <a href="catalogo.html?cat=Agasalhos">Agasalhos e Moletons</a>
                <a href="catalogo.html?cat=Cal%C3%A7as%20e%20Bermudas">Calças Helanca, Brim e Bermudas</a>
                <a href="catalogo.html?cat=Kits%20Escolares">Kits Volta às Aulas</a>
                <a href="catalogo.html?cat=Uniforme%20Corporativo">Uniformes Corporativos</a>
                <a href="catalogo.html" class="ver-todos">Ver todos os uniformes &gt;</a>
              </div>
            </div>
          </div>

          <div id="mega-colecoes" class="mega-menu-panel">
            <div class="container">
              <div class="mega-menu-list cols-2">
                ${linesList.map((col) => `<a href="catalogo.html?col=${encodeURIComponent(col)}">${col}</a>`).join('')}
              </div>
            </div>
          </div>
        </header>
      `;
    }

    const footerSlot = document.getElementById('shared-footer-slot');
    if (footerSlot) {
      footerSlot.innerHTML = `
        <footer class="site-footer" style="border-top:1px solid var(--border);">
          <div class="container">
            <div class="footer-grid">
              <div class="footer-col">
                <h4>Institucional</h4>
                <ul>
                  <li><a href="landing.html">Página de Orçamento (Tráfego Pago)</a></li>
                  <li><a href="catalogo.html?esp=combos">Kits Volta às Aulas</a></li>
                  <li><a href="conjuntos.html">Combos Completos</a></li>
                  <li><a href="javascript:void(0)" onclick="document.getElementById('pixel-toggle-btn')?.click()">Monitor de Pixel (Estudo)</a></li>
                </ul>
              </div>
              <div class="footer-col">
                <h4>Atendimento</h4>
                <ul>
                  <li><a href="javascript:void(0)" onclick="StoreApp.openModal('size-modal')">Tabela de Medidas (Infantil e Adulto)</a></li>
                  <li><a href="catalogo.html?cat=Uniforme%20Corporativo">Pedidos para Empresas (CNPJ)</a></li>
                  <li><a href="carrinho.html">Minha Sacola e Frete</a></li>
                  <li><a href="javascript:void(0)" onclick="StoreApp.openModal('vip-modal')">Atendimento via WhatsApp</a></li>
                </ul>
              </div>
              <div class="footer-col">
                <h4>${config.brandName} Confecção</h4>
                <ul>
                  <li>Seg a Sex, das 08h às 18h</li>
                  <li>CNPJ / Pix: ${config.pixCnpj || '24.362.125/0001-20'}</li>
                  <li>${config.email}</li>
                  <li>Instagram: ${config.instagramHandle}</li>
                </ul>
              </div>
              <div class="footer-col">
                <h4>Formas de Pagamento</h4>
                <div class="payment-pills">
                  <span class="payment-pill">Pix (CNPJ)</span>
                  <span class="payment-pill">Cartão até 6x</span>
                  <span class="payment-pill">Boleto Empresa</span>
                  <span class="payment-pill">Faturado</span>
                </div>
                <h4 style="margin-top:16px;">Entrega</h4>
                <div class="payment-pills">
                  <span class="payment-pill">Retirada na Confecção</span>
                  <span class="payment-pill">Entrega na Escola</span>
                  <span class="payment-pill">Correios / Brasil</span>
                </div>
              </div>
            </div>

            <div class="footer-bottom">
              <span>© 2026 <strong>${config.brandName}</strong> Confecção e Estamparia • Uniformes Escolares e Corporativos.</span>
              <button type="button" id="btn-open-admin" class="footer-admin-link">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
                </svg>
                <span>Área da Confecção (Editar Fotos e Site)</span>
              </button>
            </div>
          </div>
        </footer>

        <button type="button" id="vip-tab-btn" class="vip-floating-tab">ORÇAMENTO VIP</button>
        <button type="button" id="scroll-top-btn" class="scroll-top-btn" aria-label="Voltar ao topo">↑</button>

        <div id="global-backdrop" class="backdrop"></div>

        <aside id="mobile-nav-drawer" class="mobile-nav-drawer">
          <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid var(--border);padding-bottom:12px;">
            <span class="brand-text-stack" style="align-items:flex-start;text-align:left;">
              <img src="assets/images/inove-assinatura.png?v=20261209b" alt="Inove" class="brand-signature-img mobile-drawer" />
              <small>${config.tagline || 'Confecção e Estamparia'}</small>
            </span>
            <button type="button" id="mobile-menu-close" style="font-size:22px;">×</button>
          </div>
          <a href="landing.html" class="mobile-nav-link" style="color:var(--emerald-dark);font-weight:800;">⚡ Orçamento Rápido (Landing Page)</a>
          <a href="catalogo.html" class="mobile-nav-link"><strong>Todos os Uniformes</strong></a>
          <a href="catalogo.html?cat=Camisetas" class="mobile-nav-link">Camisetas Escolares</a>
          <a href="catalogo.html?cat=Camisas%20Polo" class="mobile-nav-link">Camisas Polo</a>
          <a href="catalogo.html?cat=Agasalhos" class="mobile-nav-link">Agasalhos e Moletons</a>
          <a href="catalogo.html?cat=Cal%C3%A7as%20e%20Bermudas" class="mobile-nav-link">Calças e Bermudas</a>
          <a href="conjuntos.html" class="mobile-nav-link">Kits Prontos</a>
          <a href="catalogo.html?cat=Uniforme%20Corporativo" class="mobile-nav-link">Uniformes para Empresas</a>
          <a href="carrinho.html" class="mobile-nav-link" style="font-weight:700;">Ver Sacola / Pedido</a>
          <hr style="border:none;border-top:1px solid var(--border);" />
          <button type="button" class="mobile-nav-link" style="text-align:left;font-weight:600;" onclick="StoreApp.closeAllOverlays();document.getElementById('open-wishlist-btn')?.click()">♥ Peças Favoritas</button>
          <button type="button" class="mobile-nav-link" style="text-align:left;font-weight:600;" onclick="StoreApp.closeAllOverlays();document.getElementById('open-account-btn')?.click()">👤 Área do Cliente</button>
        </aside>

        <aside id="cart-drawer" class="cart-drawer">
          <div class="drawer-header">
            <strong style="font-size:17px;">Sacola de Pedidos</strong>
            <button type="button" id="close-cart-btn" style="font-size:24px;line-height:1;">×</button>
          </div>
          <div class="shipping-progress-wrap">
            <div id="shipping-progress-text">Faltam R$ 299,00 para ganhar Frete Grátis</div>
            <div class="shipping-bar-bg">
              <div id="shipping-bar-fill" class="shipping-bar-fill" style="width:0%;"></div>
            </div>
          </div>
          <div id="cart-items-container" class="drawer-body"></div>
          <div class="drawer-footer">
            <div style="display:flex;justify-content:space-between;align-items:baseline;">
              <span style="font-size:13px;color:var(--text-muted);">Subtotal no Pix:</span>
              <strong id="cart-total-pix" style="font-size:18px;">R$ 0,00</strong>
            </div>
            <div id="cart-installment-note" style="font-size:12px;color:var(--text-muted);text-align:right;margin-top:-6px;"></div>
            <a id="cart-go-checkout" href="carrinho.html" class="btn-sage-pill" style="width:100%;">Finalizar pedido</a>
            <button type="button" id="cart-whatsapp-btn" class="btn-outline-pill" style="width:100%;justify-content:center;border-color:var(--emerald-dark);color:var(--emerald-dark);">
              Enviar Pedido no WhatsApp
            </button>
          </div>
        </aside>

        <div id="account-modal" class="modal-box" style="max-width:440px;">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
            <h3 id="account-modal-title" style="font-size:20px;font-weight:800;">Área do Cliente</h3>
            <button type="button" data-close-modal style="font-size:22px;">×</button>
          </div>
          <div id="account-modal-body"></div>
        </div>

        <div id="added-upsell-modal" class="modal-box" style="max-width:540px;">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
            <h3 style="font-size:18px;font-weight:800;">Uniforme adicionado ao seu pedido!</h3>
            <button type="button" data-close-modal style="font-size:22px;">×</button>
          </div>
          <p style="font-size:13px;color:var(--text-muted);margin-bottom:12px;">Complete o kit com outras peças da confecção:</p>
          <div id="upsell-modal-cards" class="upsell-modal-grid"></div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
            <button type="button" data-close-modal class="btn-rose-pill" style="width:100%;">Continuar escolhendo</button>
            <a href="carrinho.html" class="btn-sage-pill" style="width:100%;">Fechar pedido</a>
          </div>
        </div>

        <div id="vip-modal" class="modal-box" style="max-width:460px;text-align:center;">
          <div style="display:flex;justify-content:flex-end;">
            <button type="button" data-close-modal style="font-size:22px;">×</button>
          </div>
          <h3 style="font-size:20px;font-weight:800;margin-bottom:10px;">Orçamento Direto da Confecção no WhatsApp!</h3>
          <p style="font-size:14px;color:var(--text-muted);margin-bottom:18px;">
            Atendemos pais/alunos, escolas parceiras e empresas com estamparia própria e tabela especial para pedidos em quantidade.
          </p>
          <a id="vip-whatsapp-link" href="#" target="_blank" rel="noopener" class="btn-sage-pill" style="width:100%;">
            Chamar Atendimento INOVE no WhatsApp
          </a>
        </div>

        <div id="size-modal" class="modal-box">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
            <h3 style="font-size:18px;font-weight:800;">Guia de Tamanhos (Infantil e Adulto)</h3>
            <button type="button" data-close-modal style="font-size:22px;">×</button>
          </div>
          <table class="measure-table">
            <thead>
              <tr><th>Tamanho</th><th>Linha</th><th>Largura / Tórax (cm)</th><th>Comprimento (cm)</th></tr>
            </thead>
            <tbody>
              <tr><td><strong>2 / 4 / 6</strong></td><td>Infantil</td><td>32 – 37</td><td>42 – 49</td></tr>
              <tr><td><strong>8 / 10 / 12</strong></td><td>Infantil</td><td>39 – 44</td><td>52 – 59</td></tr>
              <tr><td><strong>14 / 16 / PP</strong></td><td>Juvenil / PP</td><td>46 – 49</td><td>62 – 66</td></tr>
              <tr><td><strong>P / M / G</strong></td><td>Adulto</td><td>50 – 57</td><td>68 – 74</td></tr>
              <tr><td><strong>G1 / G2 / G3</strong></td><td>Plus / Operacional</td><td>60 – 66</td><td>76 – 82</td></tr>
            </tbody>
          </table>
          <form id="size-calc-form" style="margin-top:16px;padding-top:14px;border-top:1px solid var(--border);display:grid;gap:10px;">
            <strong style="font-size:13px;">Sugestão rápida de tamanho:</strong>
            <div class="size-calc-grid">
              <input id="calc-height" type="number" placeholder="Altura (cm) ex: 145" required style="padding:8px 12px;border:1px solid var(--border);border-radius:8px;" />
              <input id="calc-weight" type="number" placeholder="Peso (kg) ex: 38" required style="padding:8px 12px;border:1px solid var(--border);border-radius:8px;" />
              <button type="submit" class="btn-gold-pill">Calcular</button>
            </div>
            <div id="calc-result" style="font-size:13px;font-weight:700;color:var(--emerald-dark);"></div>
          </form>
        </div>
      `;
    }
  }

  function openAccountOrWishlist(mode) {
    const title = document.getElementById('account-modal-title');
    const body = document.getElementById('account-modal-body');
    const savedUser = localStorage.getItem(USER_KEY);
    if (!body || !title) return;

    if (mode === 'wishlist') {
      const wishIds = getWishlist();
      const favItems = products().filter((p) => wishIds.includes(p.id));
      title.textContent = 'Peças Favoritas';
      if (!favItems.length) {
        body.innerHTML = `
          <p style="font-size:14px;color:var(--text-muted);margin-bottom:14px;">
            Clique no coração de qualquer uniforme para salvar na sua lista rápida.
          </p>
          <a href="catalogo.html" class="btn-sage-pill" style="width:100%;">Ver Catálogo</a>
        `;
      } else {
        body.innerHTML = `
          <div style="display:grid;gap:10px;">
            ${favItems
              .map(
                (p) => `
              <a href="produto.html?id=${encodeURIComponent(p.id)}" style="display:flex;align-items:center;gap:12px;padding:8px;border:1px solid var(--border);border-radius:10px;">
                <img src="${p.image}" alt="${p.name}" style="width:52px;height:68px;object-fit:cover;border-radius:6px;" />
                <div>
                  <div style="font-size:13px;font-weight:700;">${p.name}</div>
                  <div style="font-size:13px;color:var(--emerald-dark);font-weight:700;">${formatBRL(p.pricePix)}</div>
                </div>
              </a>`
              )
              .join('')}
          </div>`;
      }
      openModal('account-modal');
      return;
    }

    title.textContent = savedUser ? `Olá, ${savedUser}!` : 'Acesso Solicitante / Escola';
    body.innerHTML = savedUser
      ? `
        <p style="font-size:14px;color:var(--text-muted);margin-bottom:14px;">Sessão local conectada.</p>
        <div style="display:grid;gap:10px;">
          <a href="carrinho.html" class="btn-sage-pill" style="width:100%;">Ir para Sacola de Pedido</a>
          <button type="button" id="customer-logout-btn" class="btn-outline-pill" style="width:100%;justify-content:center;">Sair</button>
        </div>`
      : `
        <p style="font-size:13px;color:var(--text-muted);margin-bottom:14px;">Identifique-se para salvar seus itens ou solicite orçamento direto pela Landing Page:</p>
        <form id="customer-login-form" class="editor-form-grid">
          <div class="editor-field">
            <label>Nome, Escola ou Empresa</label>
            <input id="customer-email-input" type="text" required placeholder="Ex.: Colégio Objetivo / João" />
          </div>
          <button type="submit" class="btn-sage-pill" style="width:100%;">Continuar</button>
        </form>
      `;

    document.getElementById('customer-login-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const val = document.getElementById('customer-email-input').value.trim();
      if (val) {
        localStorage.setItem(USER_KEY, val);
        openAccountOrWishlist('account');
      }
    });
    document.getElementById('customer-logout-btn')?.addEventListener('click', () => {
      localStorage.removeItem(USER_KEY);
      openAccountOrWishlist('account');
    });

    openModal('account-modal');
  }

  function bindHeaderMegaMenus() {
    const header = document.getElementById('main-site-header');
    if (!header) return;

    function closeAllMegas() {
      header.querySelectorAll('.mega-menu-panel').forEach((p) => p.classList.remove('open'));
      header.querySelectorAll('.nav-item-wrap').forEach((w) => w.classList.remove('open'));
    }

    header.querySelectorAll('[data-mega-trigger]').forEach((wrap) => {
      const targetId = wrap.dataset.megaTrigger;
      const panel = document.getElementById(targetId);
      wrap.addEventListener('mouseenter', () => {
        closeAllMegas();
        wrap.classList.add('open');
        panel?.classList.add('open');
      });
      wrap.querySelector('button')?.addEventListener('click', () => {
        const already = panel?.classList.contains('open');
        closeAllMegas();
        if (!already) {
          wrap.classList.add('open');
          panel?.classList.add('open');
        }
      });
    });

    header.addEventListener('mouseleave', closeAllMegas);
  }

  function syncFixedTopOffset() {
    const edBar = document.getElementById('editor-top-bar');
    const edVisible = edBar && !edBar.classList.contains('hidden');
    const edH = edVisible ? edBar.offsetHeight : 0;

    const headerSlot = document.getElementById('shared-header-slot');
    const lpTopbar = document.querySelector('.lp-topbar');
    const activeHeader = headerSlot && headerSlot.innerHTML.trim() ? headerSlot : lpTopbar;

    if (activeHeader) {
      activeHeader.style.top = edH + 'px';
      const totalTop = edH + activeHeader.offsetHeight;
      document.body.style.paddingTop = totalTop + 'px';
    } else {
      document.body.style.paddingTop = edH + 'px';
    }
  }

  function initCarousels() {
    document.querySelectorAll('[data-carousel-next], [data-carousel-prev]').forEach((btn) => {
      if (btn.dataset.carouselBound) return;
      btn.dataset.carouselBound = '1';
      btn.addEventListener('click', () => {
        const isNext = Boolean(btn.dataset.carouselNext);
        const track = document.getElementById(btn.dataset.carouselNext || btn.dataset.carouselPrev);
        if (!track) return;
        const step = Math.max(220, Math.round(track.clientWidth * 0.72));
        if (isNext) {
          if (track.scrollLeft + track.clientWidth >= track.scrollWidth - 12) {
            track.scrollTo({ left: 0, behavior: 'smooth' });
          } else {
            track.scrollBy({ left: step, behavior: 'smooth' });
          }
        } else {
          if (track.scrollLeft <= 12) {
            track.scrollTo({ left: track.scrollWidth, behavior: 'smooth' });
          } else {
            track.scrollBy({ left: -step, behavior: 'smooth' });
          }
        }
      });
    });
  }

  function enableSwipe(el, onNext, onPrev) {
    if (!el || el.dataset.swipeBound) return;
    el.dataset.swipeBound = '1';
    let startX = 0;
    let startY = 0;
    el.addEventListener(
      'touchstart',
      (e) => {
        const t = e.changedTouches?.[0];
        if (!t) return;
        startX = t.clientX;
        startY = t.clientY;
      },
      { passive: true }
    );
    el.addEventListener(
      'touchend',
      (e) => {
        const t = e.changedTouches?.[0];
        if (!t) return;
        const dx = t.clientX - startX;
        const dy = t.clientY - startY;
        if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy) * 1.2) {
          if (dx < 0) onNext?.();
          else onPrev?.();
        }
      },
      { passive: true }
    );
  }

  let centerFocusRaf = 0;

  function updateCenterFocusCards() {
    centerFocusRaf = 0;
    const cards = document.querySelectorAll('.product-card.has-back-img');
    if (!cards.length) return;

    const topEl = document.getElementById('shared-header-slot') || document.querySelector('.lp-topbar');
    const topOffset = topEl ? Math.min(140, Math.round(topEl.getBoundingClientRect().height)) : 88;
    const vw = window.innerWidth || document.documentElement.clientWidth;
    const vh = window.innerHeight || document.documentElement.clientHeight;
    const visibleH = Math.max(240, vh - topOffset);
    const viewCenterX = vw * 0.5;
    const viewCenterY = topOffset + visibleH * 0.48;
    const maxDx = Math.max(135, vw * 0.3);
    const maxDy = Math.max(165, visibleH * 0.38);

    cards.forEach((card) => {
      const rect = card.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0 || rect.bottom < topOffset || rect.top > vh || rect.right < 0 || rect.left > vw) {
        card.classList.remove('is-center-focus');
        return;
      }
      const cx = rect.left + rect.width * 0.5;
      const cy = rect.top + rect.height * 0.5;
      const inCenter = Math.abs(cx - viewCenterX) <= maxDx && Math.abs(cy - viewCenterY) <= maxDy;
      card.classList.toggle('is-center-focus', inCenter);
    });
  }

  function refreshCenterFocus() {
    if (centerFocusRaf) return;
    centerFocusRaf = window.requestAnimationFrame(updateCenterFocusCards);
  }

  function bindCenterFocusObserver() {
    document.querySelectorAll('.product-carousel-track').forEach((track) => {
      if (track.dataset.centerTrackBound) return;
      track.dataset.centerTrackBound = '1';
      track.addEventListener('scroll', refreshCenterFocus, { passive: true });
    });

    if (!window.__inoveCenterObserverBound) {
      window.__inoveCenterObserverBound = true;
      window.addEventListener('scroll', refreshCenterFocus, { passive: true });
      window.addEventListener('resize', refreshCenterFocus, { passive: true });
      window.addEventListener('load', refreshCenterFocus, { once: true });
      const mainEl = document.querySelector('main');
      if (mainEl && window.MutationObserver) {
        const obs = new MutationObserver(() => {
          document.querySelectorAll('.product-carousel-track').forEach((track) => {
            if (!track.dataset.centerTrackBound) {
              track.dataset.centerTrackBound = '1';
              track.addEventListener('scroll', refreshCenterFocus, { passive: true });
            }
          });
          refreshCenterFocus();
        });
        obs.observe(mainEl, { childList: true, subtree: true });
      }
    }
    refreshCenterFocus();
  }

  function initSharedShell() {
    initCarousels();
    bindCenterFocusObserver();
    injectSharedShellMarkup();
    bindHeaderMegaMenus();

    const config = cfg();
    if (window.STORE_CONFIG) {
      window.STORE_CONFIG.metaPixelId = config.metaPixelId;
    }

    const messages = config.announcements || [];
    let msgIdx = 0;
    const msgEl = document.getElementById('announcement-text');
    function showAnnouncement(idx) {
      if (!messages.length || !msgEl) return;
      msgIdx = (idx + messages.length) % messages.length;
      msgEl.textContent = messages[msgIdx];
    }
    showAnnouncement(0);
    document.getElementById('announcement-prev')?.addEventListener('click', () => showAnnouncement(msgIdx - 1));
    document.getElementById('announcement-next')?.addEventListener('click', () => showAnnouncement(msgIdx + 1));
    if (messages.length > 1) setInterval(() => showAnnouncement(msgIdx + 1), 4500);

    const searchToggle = document.getElementById('search-toggle-btn');
    const searchForm = document.getElementById('header-search-form');
    const searchInput = document.getElementById('site-search-input');
    searchToggle?.addEventListener('click', () => {
      searchForm?.classList.toggle('open');
      if (searchForm?.classList.contains('open')) searchInput?.focus();
    });
    searchForm?.addEventListener('submit', (e) => {
      e.preventDefault();
      const q = searchInput.value.trim();
      window.location.href = `catalogo.html${q ? '?q=' + encodeURIComponent(q) : ''}`;
    });

    document.getElementById('open-wishlist-btn')?.addEventListener('click', () => openAccountOrWishlist('wishlist'));
    document.getElementById('open-account-btn')?.addEventListener('click', () => openAccountOrWishlist('account'));

    document.getElementById('open-cart-btn')?.addEventListener('click', openCartDrawer);
    document.getElementById('close-cart-btn')?.addEventListener('click', closeAllOverlays);
    document.getElementById('global-backdrop')?.addEventListener('click', closeAllOverlays);
    document.getElementById('mobile-menu-open')?.addEventListener('click', () => {
      document.getElementById('mobile-nav-drawer')?.classList.add('open');
      document.getElementById('global-backdrop')?.classList.add('open');
    });
    document.getElementById('mobile-menu-close')?.addEventListener('click', closeAllOverlays);
    document.querySelectorAll('.mobile-nav-link').forEach((link) => link.addEventListener('click', closeAllOverlays));
    document.querySelectorAll('[data-close-modal]').forEach((btn) => btn.addEventListener('click', closeAllOverlays));

    document.getElementById('vip-tab-btn')?.addEventListener('click', () => openModal('vip-modal'));
    const vipLink = document.getElementById('vip-whatsapp-link');
    if (vipLink) {
      vipLink.href = buildWhatsAppUrl(`Olá, equipe ${config.brandName}! Gostaria de fazer um orçamento de uniformes.`);
    }
    document.getElementById('scroll-top-btn')?.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

    document.getElementById('size-calc-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const height = Number(document.getElementById('calc-height').value);
      const weight = Number(document.getElementById('calc-weight').value);
      const out = document.getElementById('calc-result');
      if (!height || !weight || !out) return;
      let rec = 'M (Adulto)';
      if (height < 110) rec = '4 (Infantil)';
      else if (height < 125) rec = '6 ou 8 (Infantil)';
      else if (height < 142) rec = '10 ou 12 (Infantil)';
      else if (height < 156) rec = '14 ou 16 (Juvenil)';
      else if (weight < 56) rec = 'PP ou P (Adulto)';
      else if (weight < 70) rec = 'M (Adulto)';
      else if (weight < 84) rec = 'G (Adulto)';
      else rec = 'G1 ou G2 (Adulto)';
      out.textContent = `Tamanho sugerido pela confecção: ${rec}.`;
    });

    updateCartBadge();
    renderCartDrawer();
    window.PixelTracker?.mount();
    window.PixelTracker?.track('PageView');
    window.VisualEditor?.init();
    syncFixedTopOffset();
    window.addEventListener('resize', syncFixedTopOffset);
  }

  window.StoreApp = {
    formatBRL,
    getCart,
    saveCart,
    renderProductCard,
    toggleWishlist,
    addToCart,
    openCartDrawer,
    openModal,
    closeAllOverlays,
    buildWhatsAppUrl,
    initCarousels,
    enableSwipe,
    refreshCenterFocus,
    initSharedShell,
    products,
    cfg
  };
})();
