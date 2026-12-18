export const QUOTE_STATUSES = ['Pending', 'Contacted', 'Approved', 'Rejected', 'Completed']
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
