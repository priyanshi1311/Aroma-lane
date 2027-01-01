import { money } from '../utils/slugify.js';

/**
 * Centralized server-side pricing calculation for Cart, Checkout, Orders, Invoices, and Admin.
 *
 * Tax policy:
 * - When `settings.taxInclusive !== false` (default), product prices already include GST.
 *   `tax` is extracted from `afterDiscount` (`afterDiscount - afterDiscount / (1 + taxRate)`),
 *   and `total = afterDiscount + shipping` (no extra tax added on top).
 * - When `settings.taxInclusive === false`, `tax = afterDiscount * taxRate` is added to `total`.
 */
export function calculatePricing({
  lines = [],
  settings = {},
  coupon = null,
  priorPaidOrdersCount = 0,
  pairingSkus = [],
  flightSkus = [],
  now = new Date(),
} = {}) {
  const subtotal = money(lines.reduce((s, l) => s + money(l.price * l.qty), 0));

  // 1. Bundle / Pairing Discounts
  let bundleDiscount = 0;
  let bundleType = '';

  const pairingRate = Number(settings.pairingDiscountPercent ?? 10);
  if (pairingRate > 0 && Array.isArray(pairingSkus) && pairingSkus.length >= 2) {
    const uniquePairingSkus = [...new Set(pairingSkus)];
    const matchedLines = uniquePairingSkus
      .map((sku) => lines.find((l) => l.sku === sku && l.qty >= 1))
      .filter(Boolean);
    if (matchedLines.length >= 2) {
      const pairingBase = money(matchedLines.reduce((s, l) => s + money(l.price), 0));
      bundleDiscount = Math.round((pairingBase * pairingRate) / 100);
      bundleType = 'pairing';
    }
  }

  const flightRate = Number(settings.discoveryFlightDiscountPercent ?? 0);
  if (!bundleDiscount && flightRate > 0 && Array.isArray(flightSkus) && flightSkus.length >= 3) {
    const uniqueFlightSkus = [...new Set(flightSkus)];
    const matchedLines = uniqueFlightSkus
      .map((sku) => lines.find((l) => l.sku === sku && l.qty >= 1))
      .filter(Boolean);
    if (matchedLines.length >= 3) {
      const flightBase = money(matchedLines.reduce((s, l) => s + money(l.price), 0));
      bundleDiscount = Math.round((flightBase * flightRate) / 100);
      bundleType = 'discovery_flight';
    }
  }

  bundleDiscount = money(Math.min(bundleDiscount, subtotal));
  const afterBundle = money(Math.max(subtotal - bundleDiscount, 0));

  // 2. Coupon Validation & Eligibility
  let couponDiscount = 0;
  let freeShipping = false;
  let couponMessage = '';
  let appliedCouponCode = '';

  if (coupon) {
    const startsOk = !coupon.startsAt || new Date(coupon.startsAt) <= now;
    const endsOk = !coupon.endsAt || new Date(coupon.endsAt) >= now;
    const usageOk = !coupon.usageLimit || coupon.usageLimit <= 0 || coupon.usedCount < coupon.usageLimit;
    const minOrderOk = afterBundle >= Number(coupon.minOrder || 0);

    if (!coupon.active || !startsOk || !endsOk || !usageOk || !minOrderOk) {
      couponMessage = 'Coupon is not applicable';
    } else if (coupon.firstOrderOnly && priorPaidOrdersCount > 0) {
      couponMessage = 'Coupon is for first orders only';
    } else {
      const hasProductScope = Array.isArray(coupon.productIds) && coupon.productIds.length > 0;
      const hasCollectionScope = Array.isArray(coupon.collectionIds) && coupon.collectionIds.length > 0;

      let eligibleLines = lines;
      if (hasProductScope || hasCollectionScope) {
        const prodSet = new Set((coupon.productIds || []).map((id) => id.toString()));
        const colSet = new Set((coupon.collectionIds || []).map((id) => id.toString()));
        eligibleLines = lines.filter((l) => {
          const prodMatch = hasProductScope && prodSet.has(String(l.productId));
          const colMatch =
            hasCollectionScope &&
            Array.isArray(l.collectionIds) &&
            l.collectionIds.some((cid) => colSet.has(String(cid)));
          return prodMatch || colMatch;
        });
      }

      const eligibleSubtotal = money(
        eligibleLines.reduce((s, l) => s + money(l.price * l.qty), 0)
      );

      if (eligibleSubtotal <= 0) {
        couponMessage = 'Coupon does not apply to items in your bag';
      } else {
        const eligibleBase = Math.min(eligibleSubtotal, afterBundle);
        appliedCouponCode = coupon.code;
        if (coupon.type === 'percent') {
          couponDiscount = money((eligibleBase * Number(coupon.value || 0)) / 100);
          if (coupon.maxDiscount > 0) {
            couponDiscount = Math.min(couponDiscount, Number(coupon.maxDiscount));
          }
          couponDiscount = money(Math.min(couponDiscount, afterBundle));
        } else if (coupon.type === 'fixed') {
          couponDiscount = money(Math.min(Number(coupon.value || 0), eligibleBase));
        } else if (coupon.type === 'free_shipping') {
          freeShipping = true;
        }
        couponMessage = 'Coupon applied';
      }
    }
  }

  const discount = money(bundleDiscount + couponDiscount);
  const afterDiscount = money(Math.max(subtotal - discount, 0));

  // 3. Shipping
  const freeShippingThreshold = Number(settings.freeShippingThreshold ?? 999);
  const shippingFlat = Number(settings.shippingFlat ?? 99);
  const shipping =
    afterDiscount >= freeShippingThreshold || freeShipping || afterDiscount === 0
      ? 0
      : money(shippingFlat);

  // 4. Tax (Inclusive vs Exclusive)
  const taxInclusive = settings.taxInclusive !== false;
  const taxRate = Number(settings.taxRate ?? 0.18);
  const tax =
    taxRate > 0 && afterDiscount > 0
      ? taxInclusive
        ? money(afterDiscount - afterDiscount / (1 + taxRate))
        : money(afterDiscount * taxRate)
      : 0;
  const taxableValue = taxInclusive ? money(afterDiscount - tax) : afterDiscount;

  // 5. Total & Partial COD
  const total = taxInclusive
    ? money(afterDiscount + shipping)
    : money(afterDiscount + shipping + tax);

  const codEnabled = Boolean(settings.codEnabled ?? true);
  const rawAdvance = Number(settings.codAdvance ?? 250);
  const codAdvance = codEnabled && total > 0 ? money(Math.min(rawAdvance, total)) : 0;
  const codBalance = codEnabled ? money(Math.max(total - codAdvance, 0)) : 0;

  // 6. Complimentary Sample Eligibility
  const sampleThreshold = Number(settings.sampleThreshold ?? 2000);
  const samplesEligible = afterDiscount >= sampleThreshold;

  return {
    couponCode: appliedCouponCode,
    couponMessage,
    bundleType,
    samplesEligible,
    summary: {
      subtotal,
      bundleDiscount,
      couponDiscount,
      discount,
      afterDiscount,
      shipping,
      tax,
      taxableValue,
      taxRate,
      taxInclusive,
      total,
      codEnabled,
      codAdvance,
      codBalance,
    },
  };
}
