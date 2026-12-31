// Número da versão, à vista no menu. Sobe sempre em cada atualização, mesmo pequena, para se saber se já foi aplicada e se estão todos na mesma.
// É um número inteiro, para se poder comparar; no ecrã lê-se 0.6, 0.7, ... 0.10, 0.11.
export const VERSAO = 78, versao = n => '0.' + n;
// o site já tem uma versão mais nova do que a que está aberta?
export async function haNova() { try { const t = await (await fetch(new URL('versao.js', import.meta.url), { cache: 'no-store' })).text(), m = /VERSAO\s*=\s*(\d+)/.exec(t); return m && +m[1] > VERSAO ? +m[1] : 0; } catch { return 0; } }
// a versão que está na branch main do GitHub. 0 se não se conseguir saber
export const ambienteLocal = ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname);
export async function naMain() { if (ambienteLocal) return 0; try { const t = await (await fetch('https://raw.githubusercontent.com/rafaelvictorino04/CMfixe/main/game/js/versao.js?' + (Date.now() / 60000 | 0), { cache: 'no-store' })).text(), m = /VERSAO\s*=\s*(\d+)/.exec(t); return m ? +m[1] : 0; } catch { return 0; } }
// volta a pedir todos os ficheiros do jogo, em vez dos que o browser guardou, e recarrega
export async function atualiza() { const L = new Set([location.href.split('#')[0], ...performance.getEntriesByType('resource').map(e => e.name).filter(u => u.startsWith(new URL('..', import.meta.url).href))]); await Promise.race([Promise.allSettled([...L].map(async u => (await fetch(u, { cache: 'reload' })).arrayBuffer())), new Promise(r => setTimeout(r, 40000))]); location.reload(); }   // com a rede presa não se espera para sempre
