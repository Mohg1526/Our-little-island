// Keeps the game upright. iPhones don't let a page lock its rotation, so when the phone is turned the game turns back the other way.
const root = document.documentElement, main = document.getElementById('m'); let way = 0; // -1: the top of the game is on the left, 1: on the right
const phone = () => matchMedia('(pointer: coarse)').matches && Math.min(innerWidth, innerHeight) < 600;
const angle = () => { const a = typeof window.orientation === 'number' ? window.orientation : screen.orientation ? screen.orientation.angle : 0; return a === 90 ? -1 : a === -90 || a === 270 ? 1 : innerWidth > innerHeight ? -1 : 0; };
export const turned = () => way;
/** a point on the turned screen, as the game sees it */
const point = (x, y) => way < 0 ? [innerHeight - y, x] : way > 0 ? [y, innerWidth - x] : [x, y];
const get = k => Object.getOwnPropertyDescriptor(MouseEvent.prototype, k).get, CX = get('clientX'), CY = get('clientY');
Object.defineProperty(MouseEvent.prototype, 'clientX', { configurable: true, get() { return way ? point(CX.call(this), CY.call(this))[0] : CX.call(this); } });
Object.defineProperty(MouseEvent.prototype, 'clientY', { configurable: true, get() { return way ? point(CX.call(this), CY.call(this))[1] : CY.call(this); } });
const box = Element.prototype.getBoundingClientRect;
Element.prototype.getBoundingClientRect = function () { const r = box.call(this); if (!way) return r; const a = point(r.left, r.top), b = point(r.right, r.bottom), x = Math.min(a[0], b[0]), y = Math.min(a[1], b[1]); return new DOMRect(x, y, Math.abs(a[0] - b[0]), Math.abs(a[1] - b[1])); };
let was = '';
export function upright() { way = phone() && innerWidth > innerHeight ? angle() || -1 : 0; const k = way ? `${way},${innerWidth},${innerHeight}` : ''; if (k === was) return; was = k; root.classList.toggle('turned', !!way);
  main.style.cssText = way ? `position:fixed;left:0;top:0;margin:0;width:${innerHeight}px;height:${innerWidth}px;transform-origin:0 0;transform:${way < 0 ? `translateY(${innerHeight}px) rotate(-90deg)` : `translateX(${innerWidth}px) rotate(90deg)`}` : '';
  if (way) { root.style.setProperty('--st', `env(safe-area-inset-${way < 0 ? 'left' : 'right'})`); root.style.setProperty('--sb', '24px'); } else { root.style.removeProperty('--st'); root.style.removeProperty('--sb'); } }
if (main) { addEventListener('resize', upright); addEventListener('orientationchange', upright); upright(); }
