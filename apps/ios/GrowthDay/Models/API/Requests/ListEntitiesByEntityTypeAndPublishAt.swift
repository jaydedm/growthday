import Foundation
import Amplify

extension GraphQLRequest {
    static func listEntitiesByEntityTypeAndPublishAt(entityType: EntityType, nextToken: String?) -> GraphQLRequest<Items<EntityWithoutChildren>> {
        let operationName = "listEntityByEntityTypeAndPublishAt"

        let document = """
            query ListEntityByEntityTypeAndPublishAt($entityType: EntityType!, $nextToken: String = null) {
              \(operationName)(entityType: $entityType, sortDirection: DESC, limit: 20, nextToken: $nextToken) {
                nextToken
                items {
                  description
                  rootEntityId
                  entityType
                  publishAt
                  id
                  title
                  order
                  visibility
                  images {
                    url
                    imageType
                  }
                  assets {
                    items {
                      id
                      assetType
                      locator
                    }
                  }
                  startTime
                  validUntil
                  liveState
                  duration  
                }
              }
            }
        """
        
        return GraphQLRequest<Items<EntityWithoutChildren>>(
            document: document,
            variables: ["entityType": entityType.rawValue, "nextToken": nextToken as Any],
            responseType: Items<EntityWithoutChildren>.self,
            decodePath: operationName
        )
    }
}
