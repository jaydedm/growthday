export const getOfferingStackUpsellGraphqlQuery = /* GraphQL */ `
  query GetOfferingStackUpsell($campaignId: ID!) {
    getCampaign(id: $campaignId) {
      offeringStack {
        id
        offering {
          redirectUrl
        }
        upsell {
          # Level 1 - Main Upsell
          offering {
            id
            heading
            image {
              url
              width
              height
              cdnId
            }
            media {
              locator
              title
              assetType
            }
            description
            cta
            overrides {
              skipCreditCard
              trialDuration
              trialFrequency
            }
            products {
              items {
                product {
                  id
                  name
                  description
                  productNamespace
                  entitlements {
                    identifier
                  }
                  billingInterval
                  priceId
                  subscriptionGroup
                }
              }
            }
          }

          # Level 1 - Yes Path
          upsellYes {
            offering {
              id
              heading
              image {
                url
                width
                height
                cdnId
              }
              media {
                locator
                title
                assetType
              }
              description
              cta
              overrides {
                skipCreditCard
                trialDuration
                trialFrequency
              }
              products {
                items {
                  product {
                    id
                    name
                    description
                    productNamespace
                    entitlements {
                      identifier
                    }
                    billingInterval
                    priceId
                    subscriptionGroup
                  }
                }
              }
            }

            # Level 2 - Yes->Yes Path
            upsellYes {
              offering {
                id
                heading
                image {
                  url
                  width
                  height
                  cdnId
                }
                media {
                  locator
                  title
                  assetType
                }
                description
                cta
                overrides {
                  skipCreditCard
                  trialDuration
                  trialFrequency
                }
                products {
                  items {
                    product {
                      id
                      name
                      description
                      productNamespace
                      entitlements {
                        identifier
                      }
                      billingInterval
                      priceId
                      subscriptionGroup
                    }
                  }
                }
              }

              # Level 3 - Yes->Yes->Yes Path
              upsellYes {
                offering {
                  id
                  heading
                  image {
                    url
                    width
                    height
                    cdnId
                  }
                  media {
                    locator
                    title
                    assetType
                  }
                  description
                  cta
                  overrides {
                    skipCreditCard
                    trialDuration
                    trialFrequency
                  }
                  products {
                    items {
                      product {
                        id
                        name
                        description
                        productNamespace
                        entitlements {
                          identifier
                        }
                        billingInterval
                        priceId
                        subscriptionGroup
                      }
                    }
                  }
                }
              }

              # Level 3 - Yes->Yes->No Path
              upsellNo {
                offering {
                  id
                  heading
                  image {
                    url
                    width
                    height
                    cdnId
                  }
                  media {
                    locator
                    title
                    assetType
                  }
                  description
                  cta
                  overrides {
                    skipCreditCard
                    trialDuration
                    trialFrequency
                  }
                  products {
                    items {
                      product {
                        id
                        name
                        description
                        productNamespace
                        entitlements {
                          identifier
                        }
                        billingInterval
                        priceId
                        subscriptionGroup
                      }
                    }
                  }
                }
              }
            }

            # Level 2 - Yes->No Path
            upsellNo {
              offering {
                id
                heading
                image {
                  url
                  width
                  height
                  cdnId
                }
                media {
                  locator
                  title
                  assetType
                }
                description
                cta
                overrides {
                  skipCreditCard
                  trialDuration
                  trialFrequency
                }
                products {
                  items {
                    product {
                      id
                      name
                      description
                      productNamespace
                      entitlements {
                        identifier
                      }
                      billingInterval
                      priceId
                      subscriptionGroup
                    }
                  }
                }
              }

              # Level 3 - No->No->Yes Path
              upsellYes {
                offering {
                  id
                  heading
                  image {
                    url
                    width
                    height
                    cdnId
                  }
                  media {
                    locator
                    title
                    assetType
                  }
                  description
                  cta
                  overrides {
                    skipCreditCard
                    trialDuration
                    trialFrequency
                  }
                  products {
                    items {
                      product {
                        id
                        name
                        description
                        productNamespace
                        entitlements {
                          identifier
                        }
                        billingInterval
                        priceId
                        subscriptionGroup
                      }
                    }
                  }
                }
              }

              # Level 3 - No->No->No Path
              upsellNo {
                offering {
                  id
                  heading
                  image {
                    url
                    width
                    height
                    cdnId
                  }
                  media {
                    locator
                    title
                    assetType
                  }
                  description
                  cta
                  overrides {
                    skipCreditCard
                    trialDuration
                    trialFrequency
                  }
                  products {
                    items {
                      product {
                        id
                        name
                        description
                        productNamespace
                        entitlements {
                          identifier
                        }
                        billingInterval
                        priceId
                        subscriptionGroup
                      }
                    }
                  }
                }
              }
            }
          }

          # Level 1 - No Path
          upsellNo {
            offering {
              id
              heading
              image {
                url
                width
                height
                cdnId
              }
              media {
                locator
                title
                assetType
              }
              description
              cta
              overrides {
                skipCreditCard
                trialDuration
                trialFrequency
              }
              products {
                items {
                  product {
                    id
                    name
                    description
                    productNamespace
                    entitlements {
                      identifier
                    }
                    billingInterval
                    priceId
                    subscriptionGroup
                  }
                }
              }
            }

            # Level 2 - No->Yes Path
            upsellYes {
              offering {
                id
                heading
                image {
                  url
                  width
                  height
                  cdnId
                }
                media {
                  locator
                  title
                  assetType
                }
                description
                cta
                overrides {
                  skipCreditCard
                  trialDuration
                  trialFrequency
                }
                products {
                  items {
                    product {
                      id
                      name
                      description
                      productNamespace
                      entitlements {
                        identifier
                      }
                      billingInterval
                      priceId
                      subscriptionGroup
                    }
                  }
                }
              }

              # Level 3 - No->Yes->Yes Path
              upsellYes {
                offering {
                  id
                  heading
                  image {
                    url
                    width
                    height
                    cdnId
                  }
                  media {
                    locator
                    title
                    assetType
                  }
                  description
                  cta
                  overrides {
                    skipCreditCard
                    trialDuration
                    trialFrequency
                  }
                  products {
                    items {
                      product {
                        id
                        name
                        description
                        productNamespace
                        entitlements {
                          identifier
                        }
                        billingInterval
                        priceId
                        subscriptionGroup
                      }
                    }
                  }
                }
              }

              # Level 3 - No->Yes->No Path
              upsellNo {
                offering {
                  id
                  heading
                  image {
                    url
                    width
                    height
                    cdnId
                  }
                  media {
                    locator
                    title
                    assetType
                  }
                  description
                  cta
                  overrides {
                    skipCreditCard
                    trialDuration
                    trialFrequency
                  }
                  products {
                    items {
                      product {
                        id
                        name
                        description
                        productNamespace
                        entitlements {
                          identifier
                        }
                        billingInterval
                        priceId
                        subscriptionGroup
                      }
                    }
                  }
                }
              }
            }

            # Level 2 - No->No Path
            upsellNo {
              offering {
                id
                heading
                image {
                  url
                  width
                  height
                  cdnId
                }
                media {
                  locator
                  title
                  assetType
                }
                description
                cta
                overrides {
                  skipCreditCard
                  trialDuration
                  trialFrequency
                }
                products {
                  items {
                    product {
                      id
                      name
                      description
                      productNamespace
                      entitlements {
                        identifier
                      }
                      billingInterval
                      priceId
                      subscriptionGroup
                    }
                  }
                }
              }

              # Level 3 - No->No->Yes Path
              upsellYes {
                offering {
                  id
                  heading
                  image {
                    url
                    width
                    height
                    cdnId
                  }
                  media {
                    locator
                    title
                    assetType
                  }
                  description
                  cta
                  overrides {
                    skipCreditCard
                    trialDuration
                    trialFrequency
                  }
                  products {
                    items {
                      product {
                        id
                        name
                        description
                        productNamespace
                        entitlements {
                          identifier
                        }
                        billingInterval
                        priceId
                        subscriptionGroup
                      }
                    }
                  }
                }
              }

              # Level 3 - No->No->No Path
              upsellNo {
                offering {
                  id
                  heading
                  image {
                    url
                    width
                    height
                    cdnId
                  }
                  media {
                    locator
                    title
                    assetType
                  }
                  description
                  cta
                  overrides {
                    skipCreditCard
                    trialDuration
                    trialFrequency
                  }
                  products {
                    items {
                      product {
                        id
                        name
                        description
                        productNamespace
                        entitlements {
                          identifier
                        }
                        billingInterval
                        priceId
                        subscriptionGroup
                      }
                    }
                  }
                }
              }
            }
          }
        }
      }
    }
  }
`;
