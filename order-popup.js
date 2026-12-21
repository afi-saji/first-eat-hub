(function () {
  const modal = document.getElementById('je-order-modal');
  if (!modal) return;

  function closePopup() {
    modal.hidden = true;
  }

  modal.querySelectorAll('[data-je-close]').forEach((el) => {
    el.addEventListener('click', closePopup);
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !modal.hidden) closePopup();
  });

  window.showOrderPopup = function ({ orderId, restaurantName, eta, total, trackHref } = {}) {
    const idEl = document.getElementById('je-order-id');
    const nameEl = document.getElementById('je-res-name');
    const etaEl = document.getElementById('je-eta');
    const totalEl = document.getElementById('je-total');
    const trackBtn = document.getElementById('je-track-btn');

    if (idEl) idEl.textContent = orderId || '';
    if (nameEl) nameEl.textContent = restaurantName || 'Restaurant';
    if (etaEl) etaEl.textContent = eta || '30–45 min';
    if (totalEl) totalEl.textContent = `£${Number(total || 0).toFixed(2)}`;
    if (trackBtn && orderId) {
      trackBtn.href = trackHref || `#/order/${encodeURIComponent(orderId)}`;
    }
    modal.hidden = false;
  };

  window.closeOrderPopup = closePopup;
})();
