// Both shells preload the files while JS is downloading. React can mount and
// request data in parallel, but reveal text only once its metrics are stable.
const stylesheet = document.querySelector<HTMLLinkElement>('#brand-fonts');
if (stylesheet && document.fonts) {
 const root = document.documentElement;
 root.dataset.loadingFonts = '';
 const timer = window.setTimeout(() => {
  // A stalled download must neither block the UI nor change its layout later.
  stylesheet.disabled = true;
  delete root.dataset.loadingFonts;
 }, 1500);
 Promise.allSettled(['Onest', 'Unbounded'].map(family =>
  document.fonts.load(`400 16px ${family}`, 'Ключи')
 )).then(() => {
  window.clearTimeout(timer);
  delete root.dataset.loadingFonts;
 });
}
