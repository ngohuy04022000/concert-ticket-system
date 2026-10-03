const SESSION_KEY = 'concert_session_id';

export function getSessionId(): string {
  let sessionId = sessionStorage.getItem(SESSION_KEY);
  if (!sessionId) {
    sessionId = generateSessionId();
    sessionStorage.setItem(SESSION_KEY, sessionId);
  }
  return sessionId;
}

// The session id is the only credential for paying/releasing a hold, so it
// must be unguessable: use the CSPRNG rather than Date.now() + Math.random().
function generateSessionId(): string {
  if (typeof crypto.randomUUID === 'function') {
    return `sess_${crypto.randomUUID()}`;
  }
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  return `sess_${Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('')}`;
}
