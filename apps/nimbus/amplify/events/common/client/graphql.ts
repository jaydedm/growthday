export const fetchUserByExternalIdentifierQuery = /* GraphQL */ `
  query fetchUserByExternalIdentifierQuery($userUuid: String!) {
    listUserExternalIdentifierByExternalIdentifier(
      externalIdentifier: $userUuid
      limit: 1000
    ) {
      items {
        owner
        type
        externalIdentifier
      }
    }
  }
`;

export const fetchProductByProductIdQuery = /* GraphQL */ `
  query fetchProduct($store: ProductStore!, $productId: String!) {
    listProductByProductIdAndStoreAndPriceId(
      productId: $productId
      filter: { store: { eq: $store } }
      limit: 1000
    ) {
      items {
        id
        billingInterval
        businessUnit
        entitlements {
          identifier
          revenueCatEntitlementId
        }
        name
        priceId
        productCategory
        productId
        productNamespace
        store
      }
    }
  }
`;

export const fetchProductByProductIdAndPriceIdQuery = /* GraphQL */ `
  query fetchProduct(
    $store: ProductStore!
    $productId: String!
    $priceId: String
  ) {
    listProductByProductIdAndStoreAndPriceId(
      productId: $productId
      filter: { store: { eq: $store }, priceId: { eq: $priceId } }
      limit: 1000
    ) {
      items {
        id
        billingInterval
        businessUnit
        entitlements {
          identifier
          revenueCatEntitlementId
        }
        name
        priceId
        productCategory
        productId
        productNamespace
        store
      }
    }
  }
`;

export const fetchProductByPriceIdQuery = /* GraphQL */ `
  query fetchProduct($priceId: String) {
    listProducts(filter: { priceId: { eq: $priceId } }) {
      items {
        id
        billingInterval
        businessUnit
        entitlements {
          identifier
          revenueCatEntitlementId
        }
        name
        priceId
        productCategory
        productId
        productNamespace
        store
      }
    }
  }
`;

export const fetchUserSubscriptionQuery = /* GraphQL */ `
  query fetchUserSubscription($subscriptionId: String!) {
    listUserSubscriptionBySubscriptionId(
      subscriptionId: $subscriptionId
      limit: 1000
    ) {
      items {
        id
        owner
        product {
          id
          billingInterval
          businessUnit
          entitlements {
            identifier
            revenueCatEntitlementId
          }
          name
          priceId
          productCategory
          productId
          productNamespace
          store
        }
        subscriptionId
        purchaseDate
        renewalDate
        expirationDate
      }
    }
  }
`;

export const createUserSubscriptionMutation = /* GraphQL */ `
  mutation createUserSubscription(
    $owner: String!
    $productId: ID!
    $subscriptionId: String!
    $purchaseDate: AWSDateTime
    $renewalDate: AWSDateTime
    $expirationDate: AWSDateTime
    $status: UserSubscriptionStatus!
  ) {
    createUserSubscription(
      input: {
        owner: $owner
        productId: $productId
        subscriptionId: $subscriptionId
        purchaseDate: $purchaseDate
        renewalDate: $renewalDate
        expirationDate: $expirationDate
        status: $status
      }
    ) {
      id
      owner
      product {
        priceId
        productId
        store
      }
      subscriptionId
      purchaseDate
      expirationDate
      status
    }
  }
`;

export const createUserTransactionMutation = /* GraphQL */ `
  mutation createUserTransaction(
    $owner: String!
    $type: UserTransactionType
    $productId: ID!
    $currency: String
    $price: Int
    $store: String!
    $userSubscriptionId: ID
    $transactionDate: AWSDateTime!
  ) {
    createUserTransaction(
      input: {
        owner: $owner
        type: $type
        productId: $productId
        currency: $currency
        price: $price
        store: $store
        userSubscriptionId: $userSubscriptionId
        transactionDate: $transactionDate
      }
    ) {
      id
      owner
      type
      product {
        priceId
        productId
        store
      }
      currency
      price
      store
      transactionDate
    }
  }
`;

export const updateUserSubscriptionMutation = /* GraphQL */ `
  mutation updateUserSubscription(
    $id: ID!
    $expirationDate: AWSDateTime
    $purchaseDate: AWSDateTime
    $renewalDate: AWSDateTime
    $subscriptionId: String!
    $status: UserSubscriptionStatus
  ) {
    updateUserSubscription(
      input: {
        id: $id
        expirationDate: $expirationDate
        purchaseDate: $purchaseDate
        renewalDate: $renewalDate
        status: $status
      }
      condition: { subscriptionId: { eq: $subscriptionId } }
    ) {
      id
      updatedAt
      createdAt
      owner
      expirationDate
      product {
        priceId
        productId
        store
      }
      purchaseDate
      status
      subscriptionId
    }
  }
`;
