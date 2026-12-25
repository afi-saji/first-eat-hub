/* First Eat: turns the website into an installable app (phone, tablet and laptop). */
(function () {
  'use strict';
  if ('serviceWorker' in navigator) window.addEventListener('load', function () { navigator.serviceWorker.register('sw.js').catch(function () {}); });
  var standalone = (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;
  if (standalone) return;
  var KEY = 'fe_install_hidden_at', DAYS = 14, deferred = null, bar = null;
  var ua = navigator.userAgent || '', isIos = /iphone|ipad|ipod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  function hiddenRecently() { try { return Date.now() - Number(localStorage.getItem(KEY) || 0) < DAYS * 864e5; } catch (e) { return false; } }
  function hideForNow() { try { localStorage.setItem(KEY, String(Date.now())); } catch (e) {} close(); }
  function close() { if (bar) { bar.remove(); bar = null; } }
  function css() {
    if (document.getElementById('fe-pwa-css')) return;
    var s = document.createElement('style'); s.id = 'fe-pwa-css';
    s.textContent = '.fe-install{position:fixed;left:12px;right:12px;bottom:12px;margin:0 auto;max-width:430px;z-index:9998;background:#fff;border:1px solid #e5e7eb;border-radius:16px;box-shadow:0 10px 36px rgba(20,24,40,.25);padding:12px 14px;display:flex;gap:12px;align-items:center;font:14px/1.35 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;color:#1f2430}'
      + '.fe-install img{width:44px;height:44px;border-radius:10px;flex:none}.fe-install .t{flex:1;min-width:0}.fe-install b{display:block;font-size:15px}.fe-install span{color:#6b7280}'
      + '.fe-install button{border:0;cursor:pointer;font:inherit}.fe-install .go{background:#f6690f;color:#fff;font-weight:700;border-radius:10px;padding:9px 16px}.fe-install .x{background:none;color:#6b7280;font-size:20px;line-height:1;padding:4px 6px}';
    document.head.appendChild(s);
  }
  function helpText() {
    if (/FBAN|FBAV|Instagram|WhatsApp|Line\/|MicroMessenger|Snapchat|TikTok|; wv\)|GSA\//i.test(ua)) return 'This page is open inside another app (for example WhatsApp or Facebook). Tap the menu (three dots or the compass/share icon) and choose "Open in Chrome" (Android) or "Open in Safari" (iPhone). Then tap "Get the app" again.';
    if (isIos) return 'Tap the Share button (square with an arrow) at the bottom or top of Safari, then choose "Add to Home Screen" and tap Add.';
    if (/android/i.test(ua)) return 'In Chrome, tap the three dots (top right), then choose "Install app" or "Add to Home screen".';
    if (/edg\//i.test(ua)) return 'In Edge, click the three dots (top right), then Apps, then "Install this site as an app". You can also click the install icon at the right end of the address bar.';
    return 'In Chrome, click the install icon at the right end of the address bar (a small screen with a down arrow), or open the three-dots menu and choose "Install First Eat". If you see neither, use Chrome or Edge.';
  }
  function show(help) {
    if (bar || (!help && hiddenRecently()) || !document.body) return;
    css(); bar = document.createElement('div'); bar.className = 'fe-install'; bar.setAttribute('role', 'dialog'); bar.setAttribute('aria-label', 'Install First Eat');
    var img = document.createElement('img'); img.src = 'icon-192.png'; img.alt = ''; bar.appendChild(img);
    var t = document.createElement('div'); t.className = 't';
    var b = document.createElement('b'); b.textContent = help ? 'How to get the First Eat app' : 'Get the First Eat app';
    var sp = document.createElement('span'); sp.textContent = help ? helpText() : (deferred ? 'Order faster from your home screen.' : helpText());
    t.appendChild(b); t.appendChild(sp); bar.appendChild(t);
    if (deferred) { var go = document.createElement('button'); go.className = 'go'; go.type = 'button'; go.textContent = 'Install'; go.onclick = install; bar.appendChild(go); }
    var x = document.createElement('button'); x.className = 'x'; x.type = 'button'; x.setAttribute('aria-label', 'Close'); x.textContent = '×'; x.onclick = help ? close : hideForNow; bar.appendChild(x);
    document.body.appendChild(bar);
  }
  function install() {
    if (!deferred) { show(true); return; }
    var p = deferred; deferred = null; close(); p.prompt();
  }
  function link() { var a = document.getElementById('getApp'); if (a) a.hidden = false; }
  window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); deferred = e; link(); setTimeout(function () { show(); }, 2500); });
  window.addEventListener('appinstalled', function () { deferred = null; close(); var a = document.getElementById('getApp'); if (a) a.hidden = true; });
  document.addEventListener('DOMContentLoaded', function () {
    var a = document.getElementById('getApp');
    if (a) a.addEventListener('click', function (ev) { ev.preventDefault(); close(); if (deferred) install(); else show(true); });
    link(); if (isIos && !hiddenRecently()) setTimeout(function () { show(); }, 4000);
  });
})();
