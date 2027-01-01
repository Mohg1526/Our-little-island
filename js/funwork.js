// Paints the things you can tap in the background, so the game never stutters.
import { build, paintData } from './model.js';
import { FUN, colsOf, argsOf } from './funkit.js';
import './fun1.js'; import './fun2.js'; import './fun3.js'; import './fun4.js'; import './funold.js';
onmessage = e => { const [key, k, v, r, mode] = e.data; try { const q = FUN[k], o = paintData(build(m => q.f(m, ...argsOf(q, mode, v)), 0), r, q.fd / 4); postMessage([key, o], [o.d.buffer, ...(o.yw ? [o.yw.buffer] : [])]); } catch { postMessage([key, null]); } };
