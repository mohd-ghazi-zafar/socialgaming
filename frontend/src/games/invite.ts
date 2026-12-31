/** Invite links: https://<site>/?join=<room ID> opens the app and joins that room directly. */

/** Public address of the web app, used when the app itself does not run on it (Android build). */
const WEB_URL = 'https://socialgaming.vercel.app'
const KEY = 'join_game_code'

const isNative = () => !!(window as any).Capacitor?.isNativePlatform?.()

export const inviteLink = (code: string) => `${isNative() ? WEB_URL : window.location.origin}/?join=${code}`

/** Room ID of the link the app was opened with. Kept for the session so it survives logging in first. */
export function pendingInvite(): string | null {
  try {
    const url = new URL(window.location.href)
    const code = url.searchParams.get('join')
    if (code !== null) {
      url.searchParams.delete('join')
      window.history.replaceState(null, '', url.pathname + url.search + url.hash)
      if (/^\d{6}$/.test(code)) sessionStorage.setItem(KEY, code)
    }
    return sessionStorage.getItem(KEY)
  } catch {
    return null
  }
}

export function clearInvite() {
  try {
    sessionStorage.removeItem(KEY)
  } catch {
    /* storage not available */
  }
}
