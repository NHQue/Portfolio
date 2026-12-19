// URL names for the address bar (#work/roedl-campus): lower case, words
// joined with "-", umlauts written out, no other special characters.
// 'RödlCampus' -> 'roedl-campus'
const UMLAUTS = { ä: 'ae', ö: 'oe', ü: 'ue', Ä: 'Ae', Ö: 'Oe', Ü: 'Ue', ß: 'ss' }

export default function slug(name) {
  return String(name)
    .replace(/[äöüÄÖÜß]/g, (c) => UMLAUTS[c])
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '') // other accents
    .replace(/([a-z0-9])([A-Z])/g, '$1-$2') // CamelCase -> Camel-Case
    .replace(/([A-Z]+)([A-Z][a-z])/g, '$1-$2') // KITAMattenberg -> KITA-Mattenberg
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
}
