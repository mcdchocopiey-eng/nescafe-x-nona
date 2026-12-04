/**
 * NESCAFÉ x no na — Campaign Analytics & Pixel Tracking Layer
 *
 * Isi seluruh ID dan URL di bawah sebelum launch ke production.
 * Jangan menggunakan kredensial atau URL placeholder saat live.
 */
(function (window) {
  'use strict';

  var TRACKING_CONFIG = {
    META_PIXEL_ID: 'PLACEHOLDER_META_PIXEL_ID',
    TIKTOK_PIXEL_ID: 'PLACEHOLDER_TIKTOK_PIXEL_ID',
    GA4_MEASUREMENT_ID: 'PLACEHOLDER_GA4_MEASUREMENT_ID',
    HOTJAR_ID: 'PLACEHOLDER_HOTJAR_ID',
    CHECKOUT_URL: '' // PLACEHOLDER_CHECKOUT_URL — isi tautan checkout resmi sebelum launch
  };

  window.nescafeNonaDataLayer = window.nescafeNonaDataLayer || [];

  function isConfigured(value) {
    return Boolean(value) && value.indexOf('PLACEHOLDER_') !== 0;
  }

  function recordEvent(eventName, payload) {
    var entry = {
      event: eventName,
      timestamp: new Date().toISOString(),
      payload: payload || {}
    };

    window.nescafeNonaDataLayer.push(entry);

    // Meta Pixel hook (active only when real Pixel ID is configured)
    if (isConfigured(TRACKING_CONFIG.META_PIXEL_ID) && typeof window.fbq === 'function') {
      window.fbq('track', eventName, payload || {});
    }

    // TikTok Pixel hook (active only when real Pixel ID is configured)
    if (isConfigured(TRACKING_CONFIG.TIKTOK_PIXEL_ID) && window.ttq && typeof window.ttq.track === 'function') {
      window.ttq.track(eventName, payload || {});
    }

    // GA4 gtag hook (active only when real Measurement ID is configured)
    if (isConfigured(TRACKING_CONFIG.GA4_MEASUREMENT_ID) && typeof window.gtag === 'function') {
      window.gtag('event', eventName, payload || {});
    }

    // Hotjar custom event hook (active only when real Hotjar ID is configured)
    if (isConfigured(TRACKING_CONFIG.HOTJAR_ID) && typeof window.hj === 'function') {
      window.hj('event', eventName);
    }

    if (window.console && typeof window.console.debug === 'function') {
      window.console.debug('[NESCAFÉ x no na Tracking]', eventName, payload || {});
    }
  }

  window.NescafeNonaTracker = {
    config: TRACKING_CONFIG,
    trackPageView: function () {
      recordEvent('PageView', {
        page_title: document.title,
        page_location: window.location.href
      });
    },
    trackViewContent: function (contentData) {
      recordEvent('ViewContent', contentData || {});
    },
    trackAddToCart: function (product, quantity) {
      recordEvent('AddToCart', {
        content_id: product.id,
        content_name: product.name,
        content_type: 'product',
        currency: 'IDR',
        value: typeof product.price === 'number' ? product.price * quantity : null,
        quantity: quantity
      });
    },
    trackInitiateCheckout: function (cartItems, confirmedSubtotal, totalQty) {
      recordEvent('InitiateCheckout', {
        currency: 'IDR',
        value: confirmedSubtotal,
        num_items: totalQty,
        contents: cartItems.map(function (item) {
          return {
            id: item.id,
            name: item.name,
            quantity: item.qty,
            price: item.price
          };
        })
      });
    }
  };
})(window);
