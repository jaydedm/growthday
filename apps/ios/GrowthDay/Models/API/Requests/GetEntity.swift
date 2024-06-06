import Foundation
import Amplify

extension GraphQLRequest {
    static func getEntity(id: String) -> GraphQLRequest<EntityWithoutChildren> {
        let document = """
            query MyQuery4($slugId: ID!) {
              getEntity(slugId: $slugId) {
                entityType
                description
                order
                rootSlugId
                slugId
                title
                visibility
                assets {
                  items {
                    id
                    assetType
                    locator
                  }
                }
                images {
                  url
                  imageType
                }
              }
            }
        """
            
        return GraphQLRequest<EntityWithoutChildren>(
            document: document,
            variables: ["slugId": id],
            responseType: EntityWithoutChildren.self,
            decodePath: "getEntity"
        )
    }
}

struct EntityWithoutChildren: Codable {
    var entityType: EntityType
    var description: String?
    var order: Int
    var rootSlugId: String?
    var slugId: String
    var title: String
    var images: [EntityImage?]?
    var visibility: EntityVisibility
    var assets: Items<Asset>?
}

