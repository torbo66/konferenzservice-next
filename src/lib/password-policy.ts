/**
 * Regeln für neue Passwörter. Gilt für die Einstellungen und für die
 * erzwungene Änderung beim ersten Anmelden.
 *
 * Diese Regeln sollten nicht lockerer sein als die in Supabase unter
 * Authentication hinterlegten, sonst lehnt der Server ab, was die App erlaubt.
 */
export const PASSWORD_MIN_LENGTH = 10

/** Von Supabase erlaubte Sonderzeichen. */
export const PASSWORD_SYMBOLS = "!@#$%^&*()_+-=[]{};'\\:\"|<>?,./`~"

export const PASSWORD_RULE_TEXT = `Mindestens ${PASSWORD_MIN_LENGTH} Zeichen mit Groß- und Kleinbuchstaben, einer Ziffer und einem Sonderzeichen, zum Beispiel ! ? # % & +`

/** Gibt eine Fehlermeldung zurück, oder null wenn das Passwort passt. */
export function checkPassword(password: string): string | null {
  if (password.length < PASSWORD_MIN_LENGTH) {
    return `Das Passwort braucht mindestens ${PASSWORD_MIN_LENGTH} Zeichen.`
  }
  if (!/[a-zäöüß]/.test(password) || !/[A-ZÄÖÜ]/.test(password)) {
    return 'Das Passwort braucht Groß- und Kleinbuchstaben.'
  }
  if (!/[0-9]/.test(password)) {
    return 'Das Passwort braucht mindestens eine Ziffer.'
  }
  const hasSymbol = password.split('').some((c) => PASSWORD_SYMBOLS.includes(c))
  if (!hasSymbol) {
    return 'Das Passwort braucht mindestens ein Sonderzeichen, zum Beispiel ! ? # % & +'
  }
  return null
}
