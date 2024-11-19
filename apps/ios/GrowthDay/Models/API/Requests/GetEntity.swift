import Foundation
import Amplify

extension GraphQLRequest {
    static func getEntity(id: String) -> GraphQLRequest<EntityWithoutChildren> {
        let operationName = "getEntity"

        let document = """
            query GetEntity($id: ID!) {
              \(operationName)(id: $id) {
                entityType
                description
                order
                rootEntityId
                id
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
                startTime
                validUntil
                liveState
                duration
                redirectId   
                requiredEntitlements
                enforceEntitlementsAt
              }
            }
        """
            
        return GraphQLRequest<EntityWithoutChildren>(
            document: document,
            variables: ["id": id],
            responseType: EntityWithoutChildren.self,
            decodePath: operationName
        )
    }
}

struct EntityWithoutChildren: Codable {
    var entityType: EntityType
    var publishAt: Temporal.Date?
    var description: String?
    var order: Int
    var rootEntityId: String?
    var id: String
    var title: String
    var images: [EntityImage?]?
    var visibility: EntityVisibility
    var assets: Items<Asset>?
    var startTime: Temporal.DateTime?
    var validUntil: Temporal.DateTime?
    var liveState: EntityLiveState?
    var duration: Double?
    var redirectId: String?
    var requiredEntitlements: [String?]?
    var enforceEntitlementsAt: Int?
}

