/**
 * Pure backend media helpers.
 * Always renders the exact image URL stored in the backend/database.
 */

export function resolveProductImages(product) {
  return (product?.images || []).filter((img) => img?.url);
}

export function resolveProductImage(_productOrSlug, currentUrl) {
  return currentUrl || '';
}

export function resolveCollectionImage(collection) {
  return collection?.image || '';
}

export function resolveBrandImage(brand, field = 'logo') {
  return brand?.[field] || brand?.banner || brand?.logo || '';
}

export function resolveStoryImage(story) {
  return story?.image || '';
}

export function resolveBannerImage(banner) {
  return banner?.image || '';
}
