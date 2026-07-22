const SUFFIXES = /\b(inc|llc|ltd|gmbh|corp|co|company|group|holdings|plc)\.?$/i

export function getCompanyDomain(company: string): string {
  const cleaned = company
    .trim()
    .replace(SUFFIXES, '')
    .replace(/[^a-zA-Z0-9]/g, '')
    .toLowerCase()
  return `${cleaned || 'example'}.com`
}

export function getFaviconUrl(company: string): string {
  const domain = getCompanyDomain(company)
  return `https://www.google.com/s2/favicons?sz=128&domain=${domain}`
}
