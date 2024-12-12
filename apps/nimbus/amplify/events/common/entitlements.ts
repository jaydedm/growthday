import { RcSubscription } from './client/revenuecat-client';
import { NimbusProduct } from './client/nimbus-client';

/**
 * A hardcoded list of entitlements for legacy products/subscriptions that
 * should not be reflected in membership status user attribute.
 *
 * These entitlements represent products:
 * Apple:
 * - com.growthday.app.audiobooksupgrade.recurring (11_AUDIO_COURSES)
 * - com.growthday.app.gdcourses.recurring (11_VIDEO_COURSES)
 *
 * Stripe:
 * - price_1JRuTlFBHm5Si8uCKGgCc7OG (11_VIDEO_COURSES)
 * - price_1JEU1LFBHm5Si8uChLD1Neak (???)
 * - price_1JRuUHFBHm5Si8uCW7Gt4zWs (11_AUDIO_COURSES)
 * - price_1JETzmFBHm5Si8uCJmwJ4eW0 (11_AUDIO_COURSES)
 *
 * This hardcoded list help us to avoid one additional call to RC to map
 * internal product IDs to lookup keys.
 *
 * Note: We need to keep this list in sync with RC manually !!!
 */
const ENTITLEMENTS_TO_SKIP = new Set(['11_AUDIO_COURSES', '11_VIDEO_COURSES']);

/**
 * Check if a subscription retrieved from RC v2 API is video or audio course.
 */
export function isVideoOrAudioRcSubscription(sub: RcSubscription) {
  return sub.entitlements.items
    .map((it) => it.lookup_key)
    .some((item) => ENTITLEMENTS_TO_SKIP.has(item));
}

/**
 * Check if a product is video or audio course.
 * Entitlements '11_AUDIO_COURSES', '11_VIDEO_COURSES' are mapped in Airtable.
 */
export function isVideoOrAudioProduct(product: NimbusProduct) {
  return product.entitlements
    .map((it) => it.identifier)
    .some((item) => ENTITLEMENTS_TO_SKIP.has(item));
}
