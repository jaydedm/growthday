import Foundation
import Amplify

extension GraphQLRequest {
    static func getEntity(id: String) -> GraphQLRequest<EntityWithoutChildren> {
        let operationName = "getEntity"

        let document = """
            query GetEntity($id: ID!) {
              \(operationName)(id: $id) {
                createdAt
                description
                duration
                enforceEntitlementsAt
                entityType
                id
                liveState
                order
                parentId
                publishAt
                redirectId
                requiredEntitlements
                rootEntityId
                startTime
                tags
                title
                updatedAt
                validUntil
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
            variables: ["id": id],
            responseType: EntityWithoutChildren.self,
            decodePath: operationName
        )
    }
}

struct EntityWithoutChildren: Codable {
    var entityType: EntityType
    var createdAt: Temporal.DateTime?
    var updatedAt: Temporal.DateTime?
    var duration: Double?
    var publishAt: Temporal.Date?
    var parentId: String?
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
    var redirectId: String?
    var requiredEntitlements: [String?]?
    var enforceEntitlementsAt: Int?
}

