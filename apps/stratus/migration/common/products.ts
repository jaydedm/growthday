import strapiProducts from '../braze/strapi-products/output/strapi-products.json';
import strapiProductNamespaces from '../braze/strapi-products/output/strapi-product-namespaces.json';
import { BrazeStore } from '@/common/types/types-braze';

export interface Product {
  billingInterval: string;
  businessUnit: string;
  productCategory: string;
  priceId: string;
  productNamespace: string;
  productId: string;
}

/**
 * The map of products namespaces synced from Product Catalog in Airtable.
 * For more details check `strapi-products` migration script.
 *
 * Note: The file is not synced to repo, must be generated first!
 */
export const PRODUCT_NAMESPACES_MAP: Map<number, string> =
  toProductNamespaceMap();

/**
 * The map of APP_STORE products synced from Product Catalog in Airtable.
 * Key in the map is `productId` !!!
 *
 * For more details check `strapi-products` migration script.
 *
 * Note: The file is not synced to repo, must be generated first!
 */
export const APPLE_PRODUCTS_MAP: Map<string, Product> = toProductMapByProductId(
  BrazeStore.APP_STORE
);

/**
 * The map of STRIPE_GROWTHDAYINC products synced from Product Catalog in Airtable.
 * Key in the map is `priceId` !!!
 *
 * For more details check `strapi-products` migration script.
 *
 * Note: The file is not synced to repo, must be generated first!
 */
export const STRIPE_GROWTHDAYINC_PRODUCTS_MAP: Map<string, Product> =
  toProductMapByPriceId(BrazeStore.STRIPE_GROWTHDAYINC);

function toProductNamespaceMap(): Map<number, string> {
  const productsNamespaces =
    strapiProductNamespaces['data']['api::product-namespace.product-namespace'];
  return new Map(
    Object.keys(productsNamespaces).map((it) => [
      productsNamespaces[it].id,
      productsNamespaces[it].name
    ])
  );
}

function toProductMapByProductId(store: BrazeStore): Map<string, Product> {
  const products = strapiProducts['data']['api::product.product'];
  return new Map(
    Object.keys(products)
      .map((it) => {
        const product = products[it];
        return product.store === store
          ? [
              product.productId,
              {
                ...product,
                productNamespace: PRODUCT_NAMESPACES_MAP.get(
                  product.productNamespace
                )
              }
            ]
          : [];
      })
      .filter((it) => it.length === 2) as [string, Product][]
  );
}

function toProductMapByPriceId(store: BrazeStore): Map<string, Product> {
  const products = strapiProducts['data']['api::product.product'];
  return new Map(
    Object.keys(products)
      .map((it) => {
        const product = products[it];
        return product.store === store
          ? [
              product.priceId,
              {
                ...product,
                productNamespace: PRODUCT_NAMESPACES_MAP.get(
                  product.productNamespace
                )
              }
            ]
          : [];
      })
      .filter((it) => it.length === 2) as [string, Product][]
  );
}
