export const QUOTE_STATUSES = ['Pending', 'Approved']
export const COMPLAINT_STATUSES = ['Pending', 'In Progress', 'Resolved', 'Rejected']
export const ALL_ROLES = ['Admin', 'Support Manager', 'Sales Manager', 'Customer']
export const STAFF_ROLES = ['Admin', 'Support Manager', 'Sales Manager']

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

export function getUserRoles(user) {
  if (!user) return []
  if (user.isMaster) return ['Admin']
  const list = []
  if (Array.isArray(user.roles)) list.push(...user.roles)
  if (typeof user.role === 'string' && user.role) list.push(user.role)
  const unique = [...new Set(list.filter((r) => ALL_ROLES.includes(r)))]
  const staff = unique.filter((r) => STAFF_ROLES.includes(r))
  return staff.length > 0 ? staff : ['Customer']
}

export function getUserPermissions(user) {
  if (user?.permissions && typeof user.permissions === 'object') {
    return user.permissions
  }
  const roles = getUserRoles(user)
  const isAdmin = roles.includes('Admin')
  const isSupportManager = roles.includes('Support Manager')
  const isSalesManager = roles.includes('Sales Manager')
  const isStaff = isAdmin || isSupportManager || isSalesManager
  return {
    isAdmin,
    isSupportManager,
    isSalesManager,
    isStaff,
    canManageProducts: isAdmin,
    canManageWorkProof: isAdmin,
    canAssignRoles: isAdmin,
    canViewCustomers: isAdmin || isSalesManager,
    canViewQuotes: isAdmin || isSalesManager || isSupportManager,
    canManageQuotes: isAdmin || isSalesManager,
    canViewComplaints: isAdmin || isSupportManager || isSalesManager,
    canManageComplaints: isAdmin || isSupportManager,
  }
}

export function formatComplaintId(complaint) {
  if (!complaint) return '—'
  if (complaint.complaintId) return String(complaint.complaintId).toUpperCase()
  const id = complaint._id || complaint.id
  return id ? `CMP-${String(id).slice(-6).toUpperCase()}` : '—'
}

export function formatQuotationId(quote) {
  if (!quote) return '—'
  if (quote.quotationId) return String(quote.quotationId).toUpperCase()
  const id = quote._id || quote.id
  return id ? `EZ-${String(id).slice(-6).toUpperCase()}` : '—'
}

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
