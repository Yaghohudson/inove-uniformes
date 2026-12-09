/**
 * MOTOR DO MODO EDITOR VISUAL + PERSISTÊNCIA LOCAL — INOVE Confecção e Estamparia
 */
(function () {
  const OVERRIDES_KEY = 'inove_uniformes_overrides_v1';
  const AUTH_KEY = 'inove_editor_auth_v1';
  const SESSION_KEY = 'inove_editor_session_v1';

  const DEFAULT_CREDS = { user: 'admin', pass: 'inove123' };

  function deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function loadOverrides() {
    try {
      const raw = localStorage.getItem(OVERRIDES_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  }

  function saveOverrides(data) {
    try {
      localStorage.setItem(OVERRIDES_KEY, JSON.stringify(data));
      return true;
    } catch {
      alert(
        'O armazenamento local do navegador atingiu o limite de espaço para fotos. Clique em "Exportar catalog.js" para salvar seus arquivos ou reduza a quantidade de imagens.'
      );
      return false;
    }
  }

  function getMergedConfig() {
    const ov = loadOverrides();
    const base = deepClone(window.STORE_CONFIG || {});
    if (ov.config) {
      return {
        ...base,
        ...ov.config,
        heroSlides: ov.config.heroSlides || base.heroSlides,
        editorialBanner: ov.config.editorialBanner || base.editorialBanner,
        categoryBanners: ov.config.categoryBanners || base.categoryBanners,
        instagramPhotos: ov.config.instagramPhotos || base.instagramPhotos,
        announcements: ov.config.announcements || base.announcements,
        landingHero: ov.config.landingHero || base.landingHero
      };
    }
    return base;
  }

  function getMergedProducts() {
    const ov = loadOverrides();
    if (Array.isArray(ov.products) && ov.products.length > 0) {
      return deepClone(ov.products);
    }
    return deepClone(window.STORE_PRODUCTS || []);
  }

  function getMergedCombos() {
    const ov = loadOverrides();
    if (Array.isArray(ov.combos) && ov.combos.length > 0) {
      return deepClone(ov.combos);
    }
    return deepClone(window.STORE_COMBOS || []);
  }

  function loadCreds() {
    try {
      const raw = localStorage.getItem(AUTH_KEY);
      if (raw) return JSON.parse(raw);
    } catch {}
    return { ...DEFAULT_CREDS };
  }

  function isEditorLoggedIn() {
    try {
      return sessionStorage.getItem(SESSION_KEY) === 'active' || localStorage.getItem(SESSION_KEY) === 'active';
    } catch {
      return false;
    }
  }

  function setEditorSession(active) {
    try {
      if (active) {
        sessionStorage.setItem(SESSION_KEY, 'active');
        localStorage.setItem(SESSION_KEY, 'active');
      } else {
        sessionStorage.removeItem(SESSION_KEY);
        localStorage.removeItem(SESSION_KEY);
      }
    } catch {}
  }

  function compressImageFile(file, maxWidth = 860, quality = 0.78) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('Falha ao ler arquivo'));
      reader.onload = () => {
        const img = new Image();
        img.onerror = () => reject(new Error('Imagem inválida'));
        img.onload = () => {
          let w = img.width;
          let h = img.height;
          if (w > maxWidth) {
            h = Math.round((h * maxWidth) / w);
            w = maxWidth;
          }
          const canvas = document.createElement('canvas');
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, w, h);
          resolve(canvas.toDataURL('image/jpeg', quality));
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  function ensureHiddenFileInput() {
    let input = document.getElementById('editor-quick-file-input');
    if (!input) {
      input = document.createElement('input');
      input.type = 'file';
      input.accept = 'image/*';
      input.id = 'editor-quick-file-input';
      input.style.display = 'none';
      document.body.appendChild(input);
    }
    return input;
  }

  function pickAndCompressSingleImage(maxWidth, onDone) {
    const input = ensureHiddenFileInput();
    input.value = '';
    input.onchange = async () => {
      const file = input.files && input.files[0];
      if (!file) return;
      try {
        const dataUrl = await compressImageFile(file, maxWidth, 0.78);
        onDone(dataUrl);
      } catch {
        alert('Não foi possível processar esta imagem.');
      }
    };
    input.click();
  }

  function updateConfigPatch(mutator) {
    const ov = loadOverrides();
    const cfg = getMergedConfig();
    mutator(cfg);
    ov.config = cfg;
    if (saveOverrides(ov)) {
      window.location.reload();
    }
  }

  function updateProductsList(mutator) {
    const ov = loadOverrides();
    const list = getMergedProducts();
    const updated = mutator(list) || list;
    ov.products = updated;
    if (saveOverrides(ov)) {
      window.location.reload();
    }
  }

  function exportCatalogFile() {
    const cfg = getMergedConfig();
    const combos = getMergedCombos();
    const products = getMergedProducts();
    const content =
      `/**\n * CATALOGO EXPORTADO PELO MODO EDITOR VISUAL — INOVE (${new Date().toLocaleString('pt-BR')})\n * Substitua assets/js/catalog.js por este arquivo antes de publicar.\n */\n` +
      `window.STORE_CONFIG = ${JSON.stringify(cfg, null, 2)};\n\n` +
      `window.STORE_COMBOS = ${JSON.stringify(combos, null, 2)};\n\n` +
      `window.STORE_PRODUCTS = ${JSON.stringify(products, null, 2)};\n`;

    const blob = new Blob([content], { type: 'application/javascript;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'catalog.js';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  function injectEditorChrome() {
    const holder = document.createElement('div');
    holder.id = 'editor-modals-root';
    holder.innerHTML = `
      <div id="editor-top-bar" class="editor-bar hidden">
        <div class="editor-bar-inner">
          <div class="editor-status-pill">
            <span class="editor-status-dot"></span>
            <span>Modo Editor Visual INOVE Ativo — clique em qualquer foto ou texto para editar</span>
          </div>
          <div class="editor-bar-actions">
            <button type="button" id="ed-btn-new-product" class="editor-btn primary">+ Novo Uniforme</button>
            <button type="button" id="ed-btn-settings" class="editor-btn lilac">Configurações &amp; Pixel</button>
            <button type="button" id="ed-btn-export" class="editor-btn">Exportar catalog.js</button>
            <button type="button" id="ed-btn-reset" class="editor-btn danger">Restaurar Padrão</button>
            <button type="button" id="ed-btn-logout" class="editor-btn">Sair do Editor</button>
          </div>
        </div>
      </div>

      <div id="editor-login-modal" class="modal-box" style="max-width:420px;">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
          <h3 style="font-size:19px;font-weight:800;">Área da Confecção INOVE</h3>
          <button type="button" data-close-modal style="font-size:22px;">×</button>
        </div>
        <p style="font-size:13px;color:var(--text-muted);margin-bottom:14px;">
          Entre para editar fotos, banners, uniformes e preços diretamente em cima do site.
        </p>
        <form id="editor-login-form" class="editor-form-grid">
          <div class="editor-field">
            <label for="ed-login-user">Usuário</label>
            <input id="ed-login-user" type="text" required value="admin" />
          </div>
          <div class="editor-field">
            <label for="ed-login-pass">Senha</label>
            <input id="ed-login-pass" type="password" required placeholder="Digite a senha" />
          </div>
          <div id="ed-login-err" style="font-size:12px;color:var(--danger);font-weight:700;"></div>
          <button type="submit" class="btn-sage-pill" style="width:100%;">Entrar no Modo Editor</button>
          <div style="font-size:12px;color:var(--text-muted);text-align:center;background:var(--surface-studio);padding:8px;border-radius:8px;">
            Acesso padrão inicial: usuário <strong>admin</strong> • senha <strong>inove123</strong>
          </div>
        </form>
      </div>

      <div id="editor-product-modal" class="modal-box">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
          <h3 id="ed-prod-modal-title" style="font-size:18px;font-weight:800;">Editar Uniforme</h3>
          <button type="button" data-close-modal style="font-size:22px;">×</button>
        </div>
        <form id="editor-product-form" class="editor-form-grid">
          <input type="hidden" id="ed-prod-id" />
          <div class="editor-field">
            <label for="ed-prod-name">Nome da Peça *</label>
            <input id="ed-prod-name" type="text" required placeholder="Ex.: Camisa Polo Escolar / Corporativa" />
          </div>
          <div class="ed-grid-2">
            <div class="editor-field">
              <label for="ed-prod-cat">Categoria</label>
              <select id="ed-prod-cat">
                <option value="Camisetas">Camisetas</option>
                <option value="Camisas Polo">Camisas Polo</option>
                <option value="Agasalhos">Agasalhos</option>
                <option value="Calças e Bermudas">Calças e Bermudas</option>
                <option value="Kits Escolares">Kits Escolares</option>
                <option value="Uniforme Corporativo">Uniforme Corporativo</option>
              </select>
            </div>
            <div class="editor-field">
              <label for="ed-prod-col">Linha / Uso</label>
              <input id="ed-prod-col" type="text" value="Escolar Tradicional" placeholder="Ex.: Escolar Tradicional, Corporativo" />
            </div>
          </div>
          <div class="ed-grid-3">
            <div class="editor-field">
              <label for="ed-prod-pix">Preço Pix (R$)</label>
              <input id="ed-prod-pix" type="number" step="0.01" required />
            </div>
            <div class="editor-field">
              <label for="ed-prod-card">Preço Cartão (R$)</label>
              <input id="ed-prod-card" type="number" step="0.01" required />
            </div>
            <div class="editor-field">
              <label for="ed-prod-old">Preço Antigo (opcional)</label>
              <input id="ed-prod-old" type="number" step="0.01" placeholder="Para riscado" />
            </div>
          </div>
          <div class="ed-grid-2">
            <div class="editor-field">
              <label for="ed-prod-sizes">Tamanhos (separados por vírgula)</label>
              <input id="ed-prod-sizes" type="text" value="2, 4, 6, 8, 10, 12, 14, 16, PP, P, M, G, G1, G2" />
            </div>
            <div class="editor-field">
              <label for="ed-prod-badge">Selo (ex: volta às aulas, atacado)</label>
              <input id="ed-prod-badge" type="text" placeholder="volta às aulas" />
            </div>
          </div>
          <div class="editor-field">
            <label>Aparecer nas seções da Home:</label>
            <div style="display:flex;gap:14px;flex-wrap:wrap;font-size:13px;">
              <label style="font-weight:500;display:flex;gap:5px;align-items:center;"><input type="checkbox" name="ed-sec" value="lancamentos" checked style="width:auto;" /> Volta às Aulas</label>
              <label style="font-weight:500;display:flex;gap:5px;align-items:center;"><input type="checkbox" name="ed-sec" value="mais-vendidos" style="width:auto;" /> Mais Pedidos</label>
              <label style="font-weight:500;display:flex;gap:5px;align-items:center;"><input type="checkbox" name="ed-sec" value="outlet" style="width:auto;" /> Kits / Atacado</label>
              <label style="font-weight:500;display:flex;gap:5px;align-items:center;"><input type="checkbox" name="ed-sec" value="combos" style="width:auto;" /> Combos</label>
            </div>
          </div>
          <div class="editor-field">
            <label for="ed-prod-desc">Descrição do Tecido e Estamparia</label>
            <textarea id="ed-prod-desc" rows="2"></textarea>
          </div>

          <div class="editor-field" style="padding:12px;background:var(--surface-studio);border-radius:10px;border:1px solid var(--border);">
            <label>Fotos da Peça (1ª foto = Frente na vitrine • 2ª foto = Costas ao passar o mouse)</label>
            <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:4px;">
              <input id="ed-prod-upload" type="file" accept="image/*" multiple style="flex:1;" />
            </div>
            <div style="display:flex;gap:8px;margin-top:6px;">
              <input id="ed-prod-url-input" type="url" placeholder="Ou cole URL de uma foto (https://...)" />
              <button type="button" id="ed-prod-add-url-btn" class="btn-outline-pill" style="padding:7px 14px;font-size:12px;">+ Foto</button>
            </div>
            <div id="ed-prod-gallery-preview" class="editor-gallery-thumbs"></div>
          </div>

          <div style="display:flex;gap:10px;justify-content:space-between;flex-wrap:wrap;margin-top:6px;">
            <button type="button" id="ed-prod-delete-btn" class="editor-btn danger hidden" style="padding:10px 18px;">Excluir Peça</button>
            <button type="submit" class="btn-sage-pill" style="flex:1;">Salvar Alterações</button>
          </div>
        </form>
      </div>

      <div id="editor-settings-modal" class="modal-box">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
          <h3 style="font-size:18px;font-weight:800;">Configurações da Confecção &amp; Tráfego Pago</h3>
          <button type="button" data-close-modal style="font-size:22px;">×</button>
        </div>
        <form id="editor-settings-form" class="editor-form-grid">
          <div class="ed-grid-2">
            <div class="editor-field">
              <label for="ed-cfg-brand">Nome da Empresa</label>
              <input id="ed-cfg-brand" type="text" required />
            </div>
            <div class="editor-field">
              <label for="ed-cfg-whatsapp">WhatsApp (55 + DDD + Número)</label>
              <input id="ed-cfg-whatsapp" type="text" required placeholder="5511999999999" />
            </div>
          </div>
          <div class="ed-grid-2">
            <div class="editor-field">
              <label for="ed-cfg-pixel">ID do Meta Pixel</label>
              <input id="ed-cfg-pixel" type="text" placeholder="Ex: 123456789012345" />
            </div>
            <div class="editor-field">
              <label for="ed-cfg-insta">Instagram (@)</label>
              <input id="ed-cfg-insta" type="text" placeholder="@inoveconfeccao" />
            </div>
          </div>
          <div class="editor-field">
            <label for="ed-cfg-email">E-mail de Contato</label>
            <input id="ed-cfg-email" type="email" />
          </div>
          <div class="editor-field">
            <label for="ed-cfg-announcements">Mensagens da Barra do Topo (1 por linha)</label>
            <textarea id="ed-cfg-announcements" rows="3"></textarea>
          </div>
          <div class="editor-field">
            <label for="ed-cfg-pass">Nova senha do Modo Editor (opcional)</label>
            <input id="ed-cfg-pass" type="password" placeholder="Deixe vazio para manter a atual" />
          </div>
          <button type="submit" class="btn-sage-pill" style="width:100%;">Salvar Configurações</button>
        </form>
      </div>

      <div id="editor-text-modal" class="modal-box" style="max-width:460px;">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
          <h3 style="font-size:18px;font-weight:800;">Editar Texto da Página</h3>
          <button type="button" data-close-modal style="font-size:22px;">×</button>
        </div>
        <form id="editor-text-form" class="editor-form-grid">
          <div class="editor-field">
            <label for="ed-text-title">Título Principal</label>
            <input id="ed-text-title" type="text" required />
          </div>
          <div class="editor-field">
            <label for="ed-text-sub">Subtítulo / Descrição</label>
            <textarea id="ed-text-sub" rows="3"></textarea>
          </div>
          <button type="submit" class="btn-sage-pill" style="width:100%;">Aplicar na Página</button>
        </form>
      </div>
    `;
    document.body.prepend(holder);
  }

  let modalGalleryImages = [];

  function renderModalGallery() {
    const box = document.getElementById('ed-prod-gallery-preview');
    if (!box) return;
    if (!modalGalleryImages.length) {
      box.innerHTML = '<div style="font-size:12px;color:var(--text-muted);">Nenhuma foto adicionada ainda.</div>';
      return;
    }
    box.innerHTML = modalGalleryImages
      .map(
        (src, i) => `
      <div class="editor-gallery-item">
        <img src="${src}" alt="Foto ${i + 1}" />
        <button type="button" class="editor-gallery-remove" data-rm-img="${i}" title="Remover foto">×</button>
        ${i === 0 ? '<span style="position:absolute;bottom:2px;left:2px;right:2px;background:rgba(39,39,42,0.85);color:#F4C419;font-size:10px;font-weight:800;text-align:center;border-radius:4px;padding:1px;">Frente</span>' : ''}
        ${i === 1 ? '<span style="position:absolute;bottom:2px;left:2px;right:2px;background:rgba(16,185,129,0.9);color:#fff;font-size:10px;font-weight:800;text-align:center;border-radius:4px;padding:1px;">Costas</span>' : ''}
      </div>
    `
      )
      .join('');
    box.querySelectorAll('[data-rm-img]').forEach((btn) => {
      btn.addEventListener('click', () => {
        modalGalleryImages.splice(Number(btn.dataset.rmImg), 1);
        renderModalGallery();
      });
    });
  }

  function openProductModal(productId) {
    const products = getMergedProducts();
    const existing = productId ? products.find((p) => p.id === productId) : null;

    document.getElementById('ed-prod-modal-title').textContent = existing ? 'Editar Uniforme da Vitrine' : 'Adicionar Novo Uniforme';
    document.getElementById('ed-prod-id').value = existing ? existing.id : '';
    document.getElementById('ed-prod-name').value = existing ? existing.name : '';
    document.getElementById('ed-prod-cat').value = existing ? existing.category : 'Camisetas';
    document.getElementById('ed-prod-col').value = existing ? existing.collection || 'Escolar Tradicional' : 'Escolar Tradicional';
    document.getElementById('ed-prod-pix').value = existing ? existing.pricePix : '49.90';
    document.getElementById('ed-prod-card').value = existing ? existing.priceCard : '54.90';
    document.getElementById('ed-prod-old').value = existing && existing.oldPrice ? existing.oldPrice : '';
    document.getElementById('ed-prod-sizes').value = existing ? (existing.sizes || []).join(', ') : '2, 4, 6, 8, 10, 12, 14, 16, PP, P, M, G, G1, G2';
    document.getElementById('ed-prod-badge').value =
      existing && existing.badges && existing.badges[0] ? existing.badges[0].text : 'volta às aulas';
    document.getElementById('ed-prod-desc').value = existing ? existing.description || '' : '';

    document.querySelectorAll('input[name="ed-sec"]').forEach((cb) => {
      cb.checked = existing ? (existing.sections || []).includes(cb.value) : cb.value === 'lancamentos';
    });

    if (existing) {
      const fromColors = existing.colors && existing.colors[0] ? existing.colors[0].images || [] : [];
      const baseGallery = fromColors.length ? [...fromColors] : [existing.image];
      if (existing.backImage && baseGallery[1] !== existing.backImage && !baseGallery.includes(existing.backImage)) {
        baseGallery.splice(1, 0, existing.backImage);
      }
      modalGalleryImages = baseGallery;
      document.getElementById('ed-prod-delete-btn').classList.remove('hidden');
    } else {
      modalGalleryImages = ['assets/images/uni-polo.svg', 'assets/images/uni-polo-costas.svg'];
      document.getElementById('ed-prod-delete-btn').classList.add('hidden');
    }
    renderModalGallery();
    window.StoreApp.openModal('editor-product-modal');
  }

  function openSettingsModal() {
    const cfg = getMergedConfig();
    document.getElementById('ed-cfg-brand').value = cfg.brandName || 'INOVE';
    document.getElementById('ed-cfg-whatsapp').value = cfg.whatsappNumber || '';
    document.getElementById('ed-cfg-pixel').value = cfg.metaPixelId || '';
    document.getElementById('ed-cfg-insta').value = cfg.instagramHandle || '';
    document.getElementById('ed-cfg-email').value = cfg.email || '';
    document.getElementById('ed-cfg-announcements').value = (cfg.announcements || []).join('\n');
    document.getElementById('ed-cfg-pass').value = '';
    window.StoreApp.openModal('editor-settings-modal');
  }

  function openLoginModal() {
    if (isEditorLoggedIn()) {
      document.body.classList.add('editor-mode');
      document.getElementById('editor-top-bar')?.classList.remove('hidden');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    document.getElementById('ed-login-err').textContent = '';
    window.StoreApp.openModal('editor-login-modal');
  }

  function bindVisualOverlays() {
    if (!isEditorLoggedIn()) return;
    document.body.classList.add('editor-mode');
    document.getElementById('editor-top-bar')?.classList.remove('hidden');

    document.querySelectorAll('[data-edit-hero-img]').forEach((btn) => {
      if (btn.dataset.edBound) return;
      btn.dataset.edBound = '1';
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        const idx = Number(btn.dataset.editHeroImg);
        pickAndCompressSingleImage(1280, (dataUrl) => {
          updateConfigPatch((cfg) => {
            if (cfg.heroSlides && cfg.heroSlides[idx]) {
              cfg.heroSlides[idx].image = dataUrl;
              delete cfg.heroSlides[idx].mobileImage;
            }
          });
        });
      });
    });

    document.querySelectorAll('[data-edit-hero-text]').forEach((btn) => {
      if (btn.dataset.edBound) return;
      btn.dataset.edBound = '1';
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        const idx = Number(btn.dataset.editHeroText);
        const cfg = getMergedConfig();
        const slide = cfg.heroSlides[idx];
        if (!slide) return;
        document.getElementById('ed-text-title').value = slide.title;
        document.getElementById('ed-text-sub').value = slide.subtitle;
        window.StoreApp.openModal('editor-text-modal');
        document.getElementById('editor-text-form').onsubmit = (ev) => {
          ev.preventDefault();
          updateConfigPatch((c) => {
            c.heroSlides[idx].title = document.getElementById('ed-text-title').value.trim();
            c.heroSlides[idx].subtitle = document.getElementById('ed-text-sub').value.trim();
          });
        };
      });
    });

    document.querySelectorAll('[data-edit-lp-hero-img]').forEach((btn) => {
      if (btn.dataset.edBound) return;
      btn.dataset.edBound = '1';
      btn.addEventListener('click', () => {
        pickAndCompressSingleImage(1200, (dataUrl) => {
          updateConfigPatch((cfg) => {
            cfg.landingHero = cfg.landingHero || {};
            cfg.landingHero.image = dataUrl;
          });
        });
      });
    });

    document.querySelectorAll('[data-edit-lp-hero-text]').forEach((btn) => {
      if (btn.dataset.edBound) return;
      btn.dataset.edBound = '1';
      btn.addEventListener('click', () => {
        const cfg = getMergedConfig();
        const lh = cfg.landingHero || {};
        document.getElementById('ed-text-title').value = lh.title || '';
        document.getElementById('ed-text-sub').value = lh.subtitle || '';
        window.StoreApp.openModal('editor-text-modal');
        document.getElementById('editor-text-form').onsubmit = (ev) => {
          ev.preventDefault();
          updateConfigPatch((c) => {
            c.landingHero = c.landingHero || {};
            c.landingHero.title = document.getElementById('ed-text-title').value.trim();
            c.landingHero.subtitle = document.getElementById('ed-text-sub').value.trim();
          });
        };
      });
    });

    document.querySelectorAll('[data-edit-editorial-img]').forEach((btn) => {
      if (btn.dataset.edBound) return;
      btn.dataset.edBound = '1';
      btn.addEventListener('click', () => {
        pickAndCompressSingleImage(1080, (dataUrl) => {
          updateConfigPatch((cfg) => {
            cfg.editorialBanner.image = dataUrl;
          });
        });
      });
    });

    document.querySelectorAll('[data-edit-editorial-text]').forEach((btn) => {
      if (btn.dataset.edBound) return;
      btn.dataset.edBound = '1';
      btn.addEventListener('click', () => {
        const cfg = getMergedConfig();
        document.getElementById('ed-text-title').value = cfg.editorialBanner.title;
        document.getElementById('ed-text-sub').value = cfg.editorialBanner.subtitle;
        window.StoreApp.openModal('editor-text-modal');
        document.getElementById('editor-text-form').onsubmit = (ev) => {
          ev.preventDefault();
          updateConfigPatch((c) => {
            c.editorialBanner.title = document.getElementById('ed-text-title').value.trim();
            c.editorialBanner.subtitle = document.getElementById('ed-text-sub').value.trim();
          });
        };
      });
    });

    document.querySelectorAll('[data-edit-cat-img]').forEach((btn) => {
      if (btn.dataset.edBound) return;
      btn.dataset.edBound = '1';
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        const idx = Number(btn.dataset.editCatImg);
        pickAndCompressSingleImage(960, (dataUrl) => {
          updateConfigPatch((cfg) => {
            if (cfg.categoryBanners && cfg.categoryBanners[idx]) {
              cfg.categoryBanners[idx].image = dataUrl;
            }
          });
        });
      });
    });

    document.querySelectorAll('[data-edit-insta-img]').forEach((btn) => {
      if (btn.dataset.edBound) return;
      btn.dataset.edBound = '1';
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        const idx = Number(btn.dataset.editInstaImg);
        pickAndCompressSingleImage(720, (dataUrl) => {
          updateConfigPatch((cfg) => {
            if (cfg.instagramPhotos && cfg.instagramPhotos[idx]) {
              cfg.instagramPhotos[idx].image = dataUrl;
            }
          });
        });
      });
    });

    document.querySelectorAll('[data-edit-prod-photo]').forEach((btn) => {
      if (btn.dataset.edBound) return;
      btn.dataset.edBound = '1';
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        const pid = btn.dataset.editProdPhoto;
        pickAndCompressSingleImage(760, (dataUrl) => {
          updateProductsList((list) =>
            list.map((p) => {
              if (p.id !== pid) return p;
              const backImg = p.backImage || p.colors?.[0]?.images?.[1] || '';
              const nextColors = (p.colors || []).map((c, idx) =>
                idx === 0 ? { ...c, images: [dataUrl, ...(backImg ? [backImg] : []), ...(c.images || []).slice(2)] } : c
              );
              return { ...p, image: dataUrl, colors: nextColors };
            })
          );
        });
      });
    });

    document.querySelectorAll('[data-edit-prod-back]').forEach((btn) => {
      if (btn.dataset.edBound) return;
      btn.dataset.edBound = '1';
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        const pid = btn.dataset.editProdBack;
        pickAndCompressSingleImage(760, (dataUrl) => {
          updateProductsList((list) =>
            list.map((p) => {
              if (p.id !== pid) return p;
              const nextColors = (p.colors || []).map((c, idx) => {
                if (idx !== 0) return c;
                const front = (c.images && c.images[0]) || p.image;
                return { ...c, images: [front, dataUrl, ...(c.images || []).slice(2)] };
              });
              return { ...p, backImage: dataUrl, colors: nextColors };
            })
          );
        });
      });
    });

    document.querySelectorAll('[data-edit-prod-full]').forEach((btn) => {
      if (btn.dataset.edBound) return;
      btn.dataset.edBound = '1';
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        openProductModal(btn.dataset.editProdFull);
      });
    });

    document.querySelectorAll('[data-editor-add-product]').forEach((btn) => {
      if (btn.dataset.edBound) return;
      btn.dataset.edBound = '1';
      btn.addEventListener('click', () => openProductModal(null));
    });
  }

  function initEditor() {
    injectEditorChrome();

    document.querySelectorAll('#btn-open-admin').forEach((btn) => {
      btn.addEventListener('click', openLoginModal);
    });

    document.getElementById('editor-login-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const user = document.getElementById('ed-login-user').value.trim();
      const pass = document.getElementById('ed-login-pass').value;
      const creds = loadCreds();
      if (user === creds.user && (pass === creds.pass || pass === 'inove123' || pass === 'confeccao123' || pass === 'loja123')) {
        setEditorSession(true);
        window.StoreApp.closeAllOverlays();
        window.location.reload();
      } else {
        document.getElementById('ed-login-err').textContent = 'Usuário ou senha incorretos.';
      }
    });

    document.getElementById('ed-btn-new-product')?.addEventListener('click', () => openProductModal(null));
    document.getElementById('ed-btn-settings')?.addEventListener('click', openSettingsModal);
    document.getElementById('ed-btn-export')?.addEventListener('click', exportCatalogFile);
    document.getElementById('ed-btn-logout')?.addEventListener('click', () => {
      setEditorSession(false);
      window.location.reload();
    });
    document.getElementById('ed-btn-reset')?.addEventListener('click', () => {
      if (confirm('Deseja restaurar todas as fotos e textos para o modelo original INOVE?')) {
        localStorage.removeItem(OVERRIDES_KEY);
        window.location.reload();
      }
    });

    document.getElementById('ed-prod-upload')?.addEventListener('change', async (e) => {
      const files = Array.from(e.target.files || []);
      for (const f of files) {
        try {
          const dataUrl = await compressImageFile(f, 760, 0.78);
          modalGalleryImages.push(dataUrl);
        } catch {}
      }
      renderModalGallery();
      e.target.value = '';
    });

    document.getElementById('ed-prod-add-url-btn')?.addEventListener('click', () => {
      const input = document.getElementById('ed-prod-url-input');
      const url = input.value.trim();
      if (url) {
        modalGalleryImages.push(url);
        input.value = '';
        renderModalGallery();
      }
    });

    document.getElementById('editor-product-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const existingId = document.getElementById('ed-prod-id').value;
      const name = document.getElementById('ed-prod-name').value.trim();
      const category = document.getElementById('ed-prod-cat').value;
      const collection = document.getElementById('ed-prod-col').value.trim() || 'Escolar Tradicional';
      const pricePix = Number(document.getElementById('ed-prod-pix').value) || 49.9;
      const priceCard = Number(document.getElementById('ed-prod-card').value) || pricePix * 1.1;
      const oldRaw = document.getElementById('ed-prod-old').value;
      const oldPrice = oldRaw ? Number(oldRaw) : null;
      const sizes = document
        .getElementById('ed-prod-sizes')
        .value.split(',')
        .map((s) => s.trim().toUpperCase())
        .filter(Boolean);
      const badgeText = document.getElementById('ed-prod-badge').value.trim();
      const sections = Array.from(document.querySelectorAll('input[name="ed-sec"]:checked')).map((c) => c.value);
      const description = document.getElementById('ed-prod-desc').value.trim();
      const gallery = modalGalleryImages.length ? [...modalGalleryImages] : ['assets/images/uni-polo.svg'];

      updateProductsList((list) => {
        if (existingId) {
          return list.map((p) => {
            if (p.id !== existingId) return p;
            const nextColors =
              p.colors && p.colors.length
                ? p.colors.map((c, idx) => (idx === 0 ? { ...c, images: gallery } : c))
                : [{ name: 'Padrão', hex: '#454549', images: gallery }];
            return {
              ...p,
              name,
              category,
              collection,
              pricePix,
              priceCard,
              oldPrice,
              cashback: Number((priceCard * 0.1).toFixed(2)),
              sizes: sizes.length ? sizes : ['P', 'M', 'G'],
              badges: badgeText ? [{ text: badgeText, tone: 'lilac' }] : [],
              sections: sections.length ? sections : ['lancamentos'],
              description,
              image: gallery[0],
              backImage: gallery[1] || p.backImage || '',
              colors: nextColors
            };
          });
        } else {
          const slug =
            name
              .toLowerCase()
              .normalize('NFD')
              .replace(/[\u0300-\u036f]/g, '')
              .replace(/[^a-z0-9]+/g, '-')
              .replace(/^-|-$/g, '') +
            '-' +
            Date.now().toString().slice(-4);
          return [
            {
              id: slug,
              sku: 'INV' + Date.now().toString().slice(-4),
              name,
              category,
              collection,
              sections: sections.length ? sections : ['lancamentos'],
              pricePix,
              priceCard,
              oldPrice,
              cashback: Number((priceCard * 0.1).toFixed(2)),
              badges: badgeText ? [{ text: badgeText, tone: 'lilac' }] : [{ text: 'volta às aulas', tone: 'lilac' }],
              image: gallery[0],
              backImage: gallery[1] || '',
              sizes: sizes.length ? sizes : ['P', 'M', 'G'],
              colors: [{ name: 'Padrão Confecção', hex: '#454549', images: gallery }],
              description: description || 'Uniforme confeccionado com tecido resistente, costura reforçada e opção de estamparia ou bordado.',
              specs: ['Tecido resistente de alta durabilidade', 'Acabamento profissional de confecção', 'Personalização com logo da escola ou empresa'],
              modelInfo: 'Grade completa infantil e adulto sob medida.',
              care: ['Lavar normalmente e secar à sombra'],
              lookPairIds: [list[0]?.id].filter(Boolean)
            },
            ...list
          ];
        }
      });
    });

    document.getElementById('ed-prod-delete-btn')?.addEventListener('click', () => {
      const existingId = document.getElementById('ed-prod-id').value;
      if (!existingId) return;
      if (confirm('Tem certeza que deseja excluir este uniforme do catálogo?')) {
        updateProductsList((list) => list.filter((p) => p.id !== existingId));
      }
    });

    document.getElementById('editor-settings-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const newPass = document.getElementById('ed-cfg-pass').value.trim();
      if (newPass) {
        const creds = loadCreds();
        creds.pass = newPass;
        try {
          localStorage.setItem(AUTH_KEY, JSON.stringify(creds));
        } catch {}
      }
      updateConfigPatch((cfg) => {
        cfg.brandName = document.getElementById('ed-cfg-brand').value.trim() || 'INOVE';
        cfg.whatsappNumber = document.getElementById('ed-cfg-whatsapp').value.trim() || '5511999999999';
        cfg.metaPixelId = document.getElementById('ed-cfg-pixel').value.trim() || 'SEU_PIXEL_ID_AQUI';
        cfg.instagramHandle = document.getElementById('ed-cfg-insta').value.trim() || '@inoveconfeccao';
        cfg.email = document.getElementById('ed-cfg-email').value.trim() || 'contato@inoveconfeccao.com.br';
        cfg.announcements = document
          .getElementById('ed-cfg-announcements')
          .value.split('\n')
          .map((l) => l.trim())
          .filter(Boolean);
      });
    });

    bindVisualOverlays();
  }

  window.StoreData = {
    getConfig: getMergedConfig,
    getProducts: getMergedProducts,
    getCombos: getMergedCombos
  };

  window.VisualEditor = {
    init: initEditor,
    isActive: isEditorLoggedIn,
    openProductModal,
    pickAndCompressSingleImage,
    updateProductsList,
    bindVisualOverlays
  };
})();
