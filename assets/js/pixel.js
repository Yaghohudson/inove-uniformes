/**
 * Camada de Rastreamento (Meta Pixel + Modo Estudo) — INOVE Confecção e Estamparia
 */
(function () {
  const PIXEL_LOG_KEY = 'inove_pixel_study_logs_v1';

  function loadLogs() {
    try {
      return JSON.parse(sessionStorage.getItem(PIXEL_LOG_KEY) || '[]');
    } catch {
      return [];
    }
  }

  function saveLogs(logs) {
    try {
      sessionStorage.setItem(PIXEL_LOG_KEY, JSON.stringify(logs.slice(0, 20)));
    } catch {}
  }

  function initMetaPixelIfConfigured() {
    const pixelId = window.STORE_CONFIG && window.STORE_CONFIG.metaPixelId;
    if (!pixelId || pixelId === 'SEU_PIXEL_ID_AQUI') return;
    if (window.fbq) return;

    !(function (f, b, e, v, n, t, s) {
      if (f.fbq) return;
      n = f.fbq = function () {
        n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments);
      };
      if (!f._fbq) f._fbq = n;
      n.push = n;
      n.loaded = true;
      n.version = '2.0';
      n.queue = [];
      t = b.createElement(e);
      t.async = true;
      t.src = v;
      s = b.getElementsByTagName(e)[0];
      s.parentNode.insertBefore(t, s);
    })(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');

    window.fbq('init', pixelId);
  }

  function renderMonitor() {
    const list = document.getElementById('pixel-log-list');
    if (!list) return;
    const logs = loadLogs();
    if (!logs.length) {
      list.innerHTML = '<div style="opacity:0.75">Navegue, peça orçamento ou clique em Comprar para ver os eventos do Pixel em tempo real.</div>';
      return;
    }
    list.innerHTML = logs
      .map(
        (item) => `
      <div class="pixel-log-item">
        <div style="display:flex;justify-content:space-between;font-weight:700;">
          <span>${item.event}</span>
          <span style="opacity:0.65">${item.time}</span>
        </div>
        <div style="opacity:0.85;margin-top:2px;">${item.detail}</div>
      </div>`
      )
      .join('');
  }

  function trackPixel(eventName, payload = {}) {
    initMetaPixelIfConfigured();
    if (typeof window.fbq === 'function') {
      window.fbq('track', eventName, payload);
    }

    const now = new Date();
    const time = now.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    const summaryParts = [];
    if (payload.content_name) summaryParts.push(payload.content_name);
    if (payload.value) summaryParts.push(`R$ ${Number(payload.value).toFixed(2).replace('.', ',')}`);
    if (payload.method) summaryParts.push(payload.method);

    const logs = loadLogs();
    logs.unshift({
      event: eventName,
      detail: summaryParts.join(' • ') || 'Evento disparado na página',
      time
    });
    saveLogs(logs);
    renderMonitor();
  }

  function mountPixelMonitor() {
    if (document.getElementById('pixel-monitor-root')) return;
    const root = document.createElement('div');
    root.id = 'pixel-monitor-root';
    root.className = 'pixel-monitor';
    root.innerHTML = `
      <div id="pixel-panel" class="pixel-panel">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
          <strong>Monitor de Pixel (Tráfego Pago)</strong>
          <button type="button" id="pixel-clear-btn" style="color:#a1a1aa;font-size:11px;">Limpar</button>
        </div>
        <div style="color:#d4d4d8;line-height:1.4;">
          Cada ação abaixo envia um sinal de conversão para o Meta Ads / Google Ads:
        </div>
        <div id="pixel-log-list" class="pixel-log-list"></div>
      </div>
      <button type="button" id="pixel-toggle-btn" class="pixel-pill">
        <span class="pixel-dot"></span>
        <span>Pixel ao vivo</span>
      </button>
    `;
    document.body.appendChild(root);

    document.getElementById('pixel-toggle-btn').addEventListener('click', () => {
      document.getElementById('pixel-panel').classList.toggle('open');
      renderMonitor();
    });
    document.getElementById('pixel-clear-btn').addEventListener('click', () => {
      saveLogs([]);
      renderMonitor();
    });
    renderMonitor();
  }

  window.PixelTracker = {
    track: trackPixel,
    mount: mountPixelMonitor
  };
})();
