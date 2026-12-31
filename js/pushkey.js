// Works out the island's notification keys from its secret code, so the phones and the sender always agree.
// Used by the game and by tools/notify.mjs.
const p = 2n ** 256n - 2n ** 224n + 2n ** 192n + 2n ** 96n - 1n, N = 0xffffffff00000000ffffffffffffffffbce6faada7179e84f3b9cac2fc632551n;
const G = [0x6b17d1f2e12c4247f8bce6e563a440f277037d812deb33a0f4a13945d898c296n, 0x4fe342e2fe1a7f9b8ee7eb4a7c0f9e162bce33576b315ececbb6406837bf51f5n];
const mod = a => ((a % p) + p) % p, inv = a => { let [x, y, u, v] = [mod(a), p, 1n, 0n]; while (x) { const q = y / x; [y, x] = [x, y - q * x]; [v, u] = [u, v - q * u]; } return mod(v); };
const add = (a, b) => { if (!a) return b; if (!b) return a; if (a[0] === b[0] && a[1] !== b[1]) return null; const m = a[0] === b[0] ? mod((3n * a[0] * a[0] - 3n) * inv(2n * a[1])) : mod((b[1] - a[1]) * inv(b[0] - a[0])), x = mod(m * m - a[0] - b[0]); return [x, mod(m * (a[0] - x) - a[1])]; };
const mul = k => { let r = null, q = G; while (k) { if (k & 1n) r = add(r, q); q = add(q, q); k >>= 1n; } return r; };
const bytes = n => Uint8Array.from(n.toString(16).padStart(64, '0').match(/../g), h => parseInt(h, 16)), num = b => BigInt('0x' + [...b].map(v => v.toString(16).padStart(2, '0')).join(''));
export const b64 = b => btoa(String.fromCharCode(...b)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''), un64 = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
const stretch = async (code, what) => new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: new TextEncoder().encode('our-little-island ' + what), iterations: 200000 }, await crypto.subtle.importKey('raw', new TextEncoder().encode(code), 'PBKDF2', false, ['deriveBits']), 256));
/** { d, x, y, pub }: the private number, the two halves of the public point, and the public key the way phones want it */
export async function pushKey(code) { const d = num(await stretch(code, 'push')) % (N - 1n) + 1n, [x, y] = mul(d); return { d: bytes(d), x: bytes(x), y: bytes(y), pub: Uint8Array.from([4, ...bytes(x), ...bytes(y)]) }; }
export const boxKey = code => stretch(code, 'state');
