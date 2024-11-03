export const getOfferingStackUpsellGraphqlQuery = /* GraphQL */ `
  query GetOfferingStackUpsell($id: ID!) {
    getOfferingStack(id: $id) {
      upsell {
        # Level 1 - Main Upsell
        offering {
          id
          title
          image {
            url
            width
            height
            cdnId
          }
          description
          cta
          products {
            items {
              product {
                title
                frequency
                stripePriceId
                stripeProductId
              }
            }
          }
          features {
            title
            icon
          }
        }

        # Level 1 - Yes Path
        upsellYes {
          offering {
            id
            title
            image {
              url
              width
              height
              cdnId
            }
            description
            cta
            products {
              items {
                product {
                  title
                  frequency
                  stripePriceId
                  stripeProductId
                }
              }
            }
            features {
              title
              icon
            }
          }

          # Level 2 - Yes->Yes Path
          upsellYes {
            offering {
              id
              title
              image {
                url
                width
                height
                cdnId
              }
              description
              cta
              products {
                items {
                  product {
                    title
                    frequency
                    stripePriceId
                    stripeProductId
                  }
                }
              }
              features {
                title
                icon
              }
            }

            # Level 3 - Yes->Yes->Yes Path
            upsellYes {
              offering {
                id
                title
                image {
                  url
                  width
                  height
                  cdnId
                }
                description
                cta
                products {
                  items {
                    product {
                      title
                      frequency
                      stripePriceId
                      stripeProductId
                    }
                  }
                }
                features {
                  title
                  icon
                }
              }
            }

            # Level 3 - Yes->Yes->No Path
            upsellNo {
              offering {
                id
                title
                image {
                  url
                  width
                  height
                  cdnId
                }
                description
                cta
                products {
                  items {
                    product {
                      title
                      frequency
                      stripePriceId
                      stripeProductId
                    }
                  }
                }
                features {
                  title
                  icon
                }
              }
            }
          }

          # Level 2 - Yes->No Path
          upsellNo {
            offering {
              id
              title
              image {
                url
                width
                height
                cdnId
              }
              description
              cta
              products {
                items {
                  product {
                    title
                    frequency
                    stripePriceId
                    stripeProductId
                  }
                }
              }
              features {
                title
                icon
              }
            }

            # Level 3 - No->No->Yes Path
            upsellYes {
              offering {
                id
                title
                image {
                  url
                  width
                  height
                  cdnId
                }
                description
                cta
                products {
                  items {
                    product {
                      title
                      frequency
                      stripePriceId
                      stripeProductId
                    }
                  }
                }
                features {
                  title
                  icon
                }
              }
            }

            # Level 3 - No->No->No Path
            upsellNo {
              offering {
                id
                title
                image {
                  url
                  width
                  height
                  cdnId
                }
                description
                cta
                products {
                  items {
                    product {
                      title
                      frequency
                      stripePriceId
                      stripeProductId
                    }
                  }
                }
                features {
                  title
                  icon
                }
              }
            }
          }
        }

        # Level 1 - No Path
        upsellNo {
          offering {
            id
            title
            image {
              url
              width
              height
              cdnId
            }
            description
            cta
            products {
              items {
                product {
                  title
                  frequency
                  stripePriceId
                  stripeProductId
                }
              }
            }
            features {
              title
              icon
            }
          }

          # Level 2 - No->Yes Path
          upsellYes {
            offering {
              id
              title
              image {
                url
                width
                height
                cdnId
              }
              description
              cta
              products {
                items {
                  product {
                    title
                    frequency
                    stripePriceId
                    stripeProductId
                  }
                }
              }
              features {
                title
                icon
              }
            }

            # Level 3 - No->Yes->Yes Path
            upsellYes {
              offering {
                id
                title
                image {
                  url
                  width
                  height
                  cdnId
                }
                description
                cta
                products {
                  items {
                    product {
                      title
                      frequency
                      stripePriceId
                      stripeProductId
                    }
                  }
                }
                features {
                  title
                  icon
                }
              }
            }

            # Level 3 - No->Yes->No Path
            upsellNo {
              offering {
                id
                title
                image {
                  url
                  width
                  height
                  cdnId
                }
                description
                cta
                products {
                  items {
                    product {
                      title
                      frequency
                      stripePriceId
                      stripeProductId
                    }
                  }
                }
                features {
                  title
                  icon
                }
              }
            }
          }

          # Level 2 - No->No Path
          upsellNo {
            offering {
              id
              title
              image {
                url
                width
                height
                cdnId
              }
              description
              cta
              products {
                items {
                  product {
                    title
                    frequency
                    stripePriceId
                    stripeProductId
                  }
                }
              }
              features {
                title
                icon
              }
            }

            # Level 3 - No->No->Yes Path
            upsellYes {
              offering {
                id
                title
                image {
                  url
                  width
                  height
                  cdnId
                }
                description
                cta
                products {
                  items {
                    product {
                      title
                      frequency
                      stripePriceId
                      stripeProductId
                    }
                  }
                }
                features {
                  title
                  icon
                }
              }
            }

            # Level 3 - No->No->No Path
            upsellNo {
              offering {
                id
                title
                image {
                  url
                  width
                  height
                  cdnId
                }
                description
                cta
                products {
                  items {
                    product {
                      title
                      frequency
                      stripePriceId
                      stripeProductId
                    }
                  }
                }
                features {
                  title
                  icon
                }
              }
            }
          }
        }
      }
    }
  }
`;
