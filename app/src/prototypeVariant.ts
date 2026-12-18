export const prototypeVariants = [
 ['current', 'Текущий'],
 ['research', 'Для Исследования'],
] as const;
export type PrototypeVariant = typeof prototypeVariants[number][0] | 'full';
export const PROTOTYPE_VARIANT_KEY = 'keys-orbita-prototype-variant';
const changeEvent = 'keys-prototype-variant-change';

export function resolvePrototypeVariant(href: string, saved: string | null): PrototypeVariant {
 const explicit = new URL(href).searchParams.get('variant');
 // Archived catalogue scenes still use explicit full links. Never restore full from storage.
 if(explicit==='full'||explicit==='research')return explicit;
 if(explicit==='current'||explicit==='november')return 'current';
 return saved==='research'?'research':'current';
}

export function getPrototypeSelection(): PrototypeVariant {
 if(typeof location==='undefined')return 'current';
 let saved: string | null = null;
 try { saved = localStorage.getItem(PROTOTYPE_VARIANT_KEY); } catch { /* URL works without storage. */ }
 return resolvePrototypeVariant(location.href, saved);
}

// Both settings share the November product rules, editorial copy and layout.
const productEdition = (variant: PrototypeVariant) => variant==='full'?'full':'november';
export function getPrototypeVariant() {
 if(typeof location==='undefined')return 'full';
 return productEdition(getPrototypeSelection());
}

export function setPrototypeVariant(variant: PrototypeVariant) {
 const url = new URL(location.href);
 url.searchParams.set('variant', variant);
 history.replaceState(history.state, '', url);
 if(variant!=='full'){
  try { localStorage.setItem(PROTOTYPE_VARIANT_KEY, variant); } catch { /* Keep the choice in the URL. */ }
 }
 if(typeof document!=='undefined')document.documentElement.dataset.prototypeVariant=productEdition(variant);
 window.dispatchEvent(new Event(changeEvent));
}

export function subscribePrototypeVariant(onChange: () => void) {
 window.addEventListener(changeEvent, onChange);
 window.addEventListener('popstate', onChange);
 return () => {
  window.removeEventListener(changeEvent, onChange);
  window.removeEventListener('popstate', onChange);
 };
}
