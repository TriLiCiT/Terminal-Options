/* Terminal / GIT Journey (Command Galaxy): Android app only.
 * In the Android app (built with Capacitor), the phone's Back button first closes whatever is open
 * (the Play window, the Options & arguments guide, the search, a menu, a card's spellbook page, a flipped card), then steps back,
 * then leaves the app.
 * On the website this file does nothing: window.Capacitor only exists inside the app. */
(function () {
   'use strict';
   const cap = window.Capacitor;
   const App = window.capacitorApp && window.capacitorApp.App;
   if (!cap || typeof cap.isNativePlatform !== 'function' || !cap.isNativePlatform() || !App) return;

   document.documentElement.classList.add('is-app');
   // app.js closes menus and the spellbook page, and turns a flipped card back over, on Escape
   const escape = () => document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));

   App.addListener('backButton', ({ canGoBack }) => {
      const play = document.getElementById('play');
      const palette = document.getElementById('palette');
      const flipped = document.querySelector('.scard.is-flipped');
      const drawer = document.getElementById('drawer');
      const menus = document.querySelector('.seed.is-open, .menu-list:not([hidden])');
      if (play && play.open) { play.close(); return; }
      // the Options & arguments guide: on a phone, Back goes from a page to the list, then closes it
      const codex = document.getElementById('codex');
      if (codex && codex.open) {
         const toList = codex.querySelector('[data-cx-list]');
         if (codex.classList.contains('is-detail') && window.innerWidth <= 700 && toList) toList.click(); else codex.close();
         return;
      }
      if (palette && palette.open) { palette.close(); return; }
      if (menus || flipped || (drawer && drawer.open)) { escape(); return; }
      if (canGoBack) { history.back(); return; }
      App.minimizeApp();   // keeps your place, like the Home button
   });
})();
