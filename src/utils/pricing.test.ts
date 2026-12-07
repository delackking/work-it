import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateBasketPricing,
  calculateCommissionSplit,
  formatINR,
  getTrackingProgressIndex,
  getTrackingStages,
} from './pricing';
import type { ServiceItem } from '../types/workit';

const mockServices: ServiceItem[] = [
  {
    id: 'srv-laundry',
    categoryId: 'laundry-alteration',
    subcategory: 'Wash & Fold',
    name: 'Laundry Service',
    tagline: 'Fresh wash & fold',
    description: 'Doorstep laundry',
    price: 149,
    unitLabel: 'per 5 kg',
    duration: '24 hrs',
    rating: 4.8,
    reviewCount: 210,
    fulfilmentModel: 'managed-service',
    whatsIncluded: [],
    additionalCharges: [],
    cancellationPolicy: 'Free up to 1 hr before pickup',
    faqs: [],
    available: true,
    commissionRate: 15,
    areas: ['Rohini'],
  },
  {
    id: 'srv-cleaning',
    categoryId: 'cleaning-services',
    subcategory: 'Home Cleaning',
    name: 'Home Cleaning',
    tagline: 'Spotless rooms',
    description: 'Deep surface clean',
    price: 399,
    unitLabel: 'per 2BHK',
    duration: '90 min',
    rating: 4.9,
    reviewCount: 320,
    fulfilmentModel: 'on-site',
    whatsIncluded: [],
    additionalCharges: [],
    cancellationPolicy: 'Free up to 2 hrs before slot',
    faqs: [],
    available: true,
    commissionRate: 18,
    areas: ['Rohini'],
  },
  {
    id: 'srv-electrician',
    categoryId: 'home-services',
    subcategory: 'Electrician',
    name: 'Electrical Visit',
    tagline: 'Verified electrician',
    description: 'Inspection & repair',
    price: 299,
    unitLabel: 'per visit',
    duration: '45 min',
    rating: 4.9,
    reviewCount: 410,
    fulfilmentModel: 'on-site',
    whatsIncluded: [],
    additionalCharges: [],
    cancellationPolicy: 'Free before pro dispatch',
    faqs: [],
    available: true,
    commissionRate: 15,
    areas: ['Rohini'],
  },
];

test('single service basket applies no bundle discount and adds convenience fee', () => {
  const result = calculateBasketPricing(
    [{ serviceId: 'srv-electrician', quantity: 1 }],
    mockServices
  );
  assert.equal(result.subtotal, 299);
  assert.equal(result.bundleDiscount, 0);
  assert.equal(result.convenienceFee, 29);
  assert.equal(result.total, 328);
});

test('multi-service basket triggers ₹100 bundle discount and supports SAVE100 coupon', () => {
  const result = calculateBasketPricing(
    [
      { serviceId: 'srv-laundry', quantity: 1 },
      { serviceId: 'srv-cleaning', quantity: 1 },
      { serviceId: 'srv-electrician', quantity: 1 },
    ],
    mockServices,
    'SAVE100'
  );
  assert.equal(result.subtotal, 847);
  assert.equal(result.bundleDiscount, 100);
  assert.equal(result.couponDiscount, 100);
  assert.equal(result.totalSavings, 200);
  assert.equal(result.total, 847 - 200 + 29);
  assert.equal(result.couponError, null);
});

test('coupon below minimum order returns clear error message without crashing', () => {
  const result = calculateBasketPricing(
    [{ serviceId: 'srv-laundry', quantity: 1 }],
    mockServices,
    'SAVE100'
  );
  assert.equal(result.couponDiscount, 0);
  assert.ok(result.couponError?.includes('SAVE100'));
});

test('commission split calculates exact platform share and partner/pro payout', () => {
  const split = calculateCommissionSplit(1000, 15);
  assert.equal(split.commissionAmount, 150);
  assert.equal(split.netPayout, 850);
});

test('fulfilment model tracking stages map all 3 operational models accurately', () => {
  assert.equal(getTrackingStages('on-site').length, 6);
  assert.equal(getTrackingStages('managed-service').length, 7);
  assert.equal(getTrackingStages('managed-asset').length, 6);
  assert.equal(getTrackingProgressIndex('on-site', 'arrived'), 3);
  assert.equal(getTrackingProgressIndex('managed-service', 'at_partner'), 3);
  assert.equal(getTrackingProgressIndex('managed-asset', 'completed'), 5);
});

test('Indian Rupee formatting uses standard Indian comma grouping', () => {
  assert.equal(formatINR(125450), '₹1,25,450');
  assert.equal(formatINR(299), '₹299');
});
