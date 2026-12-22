export const QUOTE_STATUSES = ['Pending', 'Contacted', 'Approved', 'Rejected', 'Completed']
export const PRICE_ON_REQUEST_CATEGORIES = [
  'Automatic Car Washer',
  'Heavy Vehicle Washing Plant',
]
export function isPriceOnRequestCategory(category) {
  return PRICE_ON_REQUEST_CATEGORIES.includes(category)
}
export const PRODUCT_CATEGORIES = [
  'Automatic Car Washer',
  'High Pressure Washer',
  'Plunger Pump',
  'Dry Cleaner & Vacuum Cleaner',
  'Underbody & Top Wash Cleaner',
  'Heavy Vehicle Washing Plant',
  'Steam Cleaner',
  'ABC Setup',
  'Accessories',
  'Sweeper & Scrubber',
  'Consumable Items',
  'Other',
]

export const SALES_PHONES = [
  { href: '+919217175025', display: '+91-9217175025', whatsapp: '919217175025' },
  { href: '+919217177088', display: '+91-9217177088', whatsapp: '919217177088' },
]

export function whatsappUrl(phone = SALES_PHONES[0].whatsapp, message = '') {
  const digits = String(phone).replace(/\D/g, '')
  const number = digits.length === 10 ? '91' + digits : digits
  return 'https://wa.me/' + number + (message ? '?text=' + encodeURIComponent(message) : '')
}

export function slugifyProduct(name) {
  return String(name || '')
    .toLowerCase()
    .trim()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

export function productSlugPath(productOrId) {
  if (!productOrId) return '/catalog'
  if (typeof productOrId === 'string') return '/product/' + encodeURIComponent(productOrId)
  const slug = slugifyProduct(productOrId.productName)
  if (slug) return '/product/' + encodeURIComponent(slug)
  return '/product/' + encodeURIComponent(productOrId._id || '')
}

export function isObjectId(value) {
  return typeof value === 'string' && /^[a-f\d]{24}$/i.test(value.trim())
}
