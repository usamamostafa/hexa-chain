// 3eltna-bridge.js — يبعت سكور اللعبة لعيلتنا لما تتفتح من جوه عيلتنا
(function () {
  const API = 'https://jnrqokhquuwhyhmjtmsg.supabase.co/functions/v1/dynamic-worker';
  const PARENT_ORIGIN = 'https://3eltna.var-app.workers.dev';
  const GAME_ID = 'hexa-chain';

  const token = new URLSearchParams(location.search).get('3eltna');
  let startedAt = Date.now();
  let sending = false;

  window.Eltna = {
    active: !!token,
    start() { startedAt = Date.now(); },
    async submit({ score, level = null, moves = null }) {
      if (!token || sending) return { ok: false, reason: token ? 'busy' : 'not_from_3eltna' };
      sending = true;
      const body = {
        token,
        game: GAME_ID,
        score: Math.max(0, Math.floor(Number(score) || 0)),
        level,
        moves,
        duration_ms: Date.now() - startedAt,
      };
      try {
        const r = await fetch(API, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body),
        });
        const data = await r.json().catch(() => ({}));
        if (window.parent !== window) {
          window.parent.postMessage({ type: '3eltna:score', ok: r.ok, ...data }, PARENT_ORIGIN);
        }
        return { ok: r.ok, ...data };
      } catch (e) {
        return { ok: false, reason: 'network' };
      } finally {
        sending = false;
      }
    },
  };
})();
