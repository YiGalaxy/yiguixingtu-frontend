export const HOME_INTRO_STORAGE_KEY = 'yiguixingtu:home-intro:seen:v1'

let completedInMemory = false

export function shouldPlayHomeIntro() {
  if (completedInMemory) return false
  try {
    return window.localStorage.getItem(HOME_INTRO_STORAGE_KEY) !== 'seen'
  } catch {
    // Storage restrictions must not prevent entering the homepage.
    return true
  }
}

export function rememberHomeIntro() {
  completedInMemory = true
  try {
    window.localStorage.setItem(HOME_INTRO_STORAGE_KEY, 'seen')
  } catch {
    // Keep the in-memory flag for subsequent visits in this app instance.
  }
}
