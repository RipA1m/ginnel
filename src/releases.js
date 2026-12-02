/* ------------------------------------------------------------------ *
 * GitHub Releases, read without a token.
 *
 * One place to change the repository: the download menu and the app
 * preview both read the public site repository's releases.
 * ------------------------------------------------------------------ */

export const RELEASES_API = 'https://api.github.com/repos/RipA1m/ginnel/releases?per_page=10'
export const RELEASES_PAGE = 'https://github.com/RipA1m/ginnel/releases'

export async function fetchReleases() {
  const response = await fetch(RELEASES_API, {
    headers: { Accept: 'application/vnd.github+json' },
  })
  if (!response.ok) throw new Error(`GitHub responded ${response.status}`)
  return response.json()
}
