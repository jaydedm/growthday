import { bodiProductsMap } from './product-prices';

describe('bodiProductsMap', () => {
  test.each([
    {
      productId: 'MDUSGDAYALL301',
      expectedPrice: 499,
      expectedCurrency: 'USD'
    },
    {
      productId: 'MDCAGDAYALL301',
      expectedPrice: 499,
      expectedCurrency: 'USD'
    },
    {
      productId: 'MDUSGDAYANNU301',
      expectedPrice: 299,
      expectedCurrency: 'USD'
    },
    {
      productId: 'MDCAGDAYANNU301',
      expectedPrice: 299,
      expectedCurrency: 'USD'
    }
  ])(
    'should return correct price and currency for product id: $productId',
    async ({ productId, expectedPrice, expectedCurrency }) => {
      const bodiProduct = bodiProductsMap.get(productId);
      expect(bodiProduct?.price).toBe(expectedPrice);
      expect(bodiProduct?.currency).toBe(expectedCurrency);
    }
  );
});
