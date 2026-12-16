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
]

export function whatsappUrl(phone = '9311313886', message = '') {
  const digits = String(phone).replace(/\D/g, '')
  const number = digits.length === 10 ? '91' + digits : digits
  return 'https://wa.me/' + number + (message ? '?text=' + encodeURIComponent(message) : '')
}
