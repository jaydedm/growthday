import Foundation
import Amplify

extension GraphQLRequest {
    static func getCourse(id: String) -> GraphQLRequest<CourseEntity> {
        let document = """
            query MyQuery4($slugId: ID!) {
              getEntity(slugId: $slugId) {
                children {
                  entities {
                    items {
                      children {
                        entities {
                          items {
                            visibility
                            title
                            slugId
                            rootSlugId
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
                      slugId
                      rootSlugId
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
                rootSlugId
                slugId
                title
                visibility
              }
            }
        """
            
        return GraphQLRequest<CourseEntity>(
            document: document,
            variables: ["slugId": id],
            responseType: CourseEntity.self,
            decodePath: "getEntity"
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
    var rootSlugId: String?
    var id: String { slugId }
    var slugId: String
    var title: String
    var images: [EntityImage?]?
    var visibility: EntityVisibility
    var assets: Items<Asset>?
}

