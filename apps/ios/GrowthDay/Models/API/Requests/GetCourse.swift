import Foundation
import Amplify

extension GraphQLRequest {
    static func getCourse(id: String) -> GraphQLRequest<CourseEntity> {
        let operationName = "getEntity"

        let document = """
            query GetEntity($id: ID!) {
              \(operationName)(id: $id) {
                children {
                  entities {
                    items {
                      children {
                        entities {
                          items {
                            visibility
                            title
                            id
                            rootEntityId
                            description
                            entityType
                            order
                            images {
                              url
                              imageType
                            }
                            assets(filter: {assetType: {eq: WISTIA_ID}}) {
                              items {
                                id
                                locator
                                assetType
                              }
                            }
                          }
                        }
                      }
                      visibility
                      title
                      id
                      rootEntityId
                      description
                      entityType
                      order
                      images {
                        url
                        imageType
                      }
                      assets(filter: {assetType: {eq: WISTIA_ID}}) {
                        items {
                          id
                          locator
                          assetType
                        }
                      }
                    }
                  }
                }
                entityType
                description
                order
                images {
                  url
                  imageType
                }
                rootEntityId
                id
                title
                visibility
                requiredEntitlements
              }
            }
        """
            
        return GraphQLRequest<CourseEntity>(
            document: document,
            variables: ["id": id],
            responseType: CourseEntity.self,
            decodePath: operationName
        )
    }
}

struct CourseChildrenRelationship: Codable {
    var entities: Items<CourseEntity>
}

struct Items<T: Codable>: Codable {
    var nextToken: String?
    var items: [T]
}

struct CourseEntity: Codable, Identifiable {
    var children: CourseChildrenRelationship?
    var entityType: EntityType
    var description: String?
    var order: Int
    var rootEntityId: String?
    var id: String
    var title: String
    var images: [EntityImage?]?
    var visibility: EntityVisibility
    var assets: Items<Asset>?
    var requiredEntitlements: [String?]?
}

