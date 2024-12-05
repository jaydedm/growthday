import strapiProducts from '../braze/strapi-products/output/strapi-products.json';
import strapiProductNamespaces from '../braze/strapi-products/output/strapi-product-namespaces.json';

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
 * The map of products synced from Product Catalog in Airtable.
 * For more details check `strapi-products` migration script.
 *
 * Note: The file is not synced to repo, must be generated first!
 */
export const PRODUCTS_MAP: Map<string, Product> =
  toProductNamespaceMapByProductId();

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

function toProductNamespaceMapByProductId(): Map<string, Product> {
  const products = strapiProducts['data']['api::product.product'];
  return new Map(
    Object.keys(products)
      .map((it) => {
        const product = products[it];
        return product.store === 'APP_STORE'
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

console.log(PRODUCTS_MAP.get('com.growthday.app.mastery.monthly.trial'));
