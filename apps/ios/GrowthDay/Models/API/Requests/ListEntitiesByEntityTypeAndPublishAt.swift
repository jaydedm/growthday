import Foundation
import Amplify

extension GraphQLRequest {
    static func listEntitiesByEntityTypeAndPublishAt(entityType: EntityType, nextToken: String?) -> GraphQLRequest<Items<EntityWithoutChildren>> {
        
        let document = """
            query MyQuery($entityType: EntityType!, $nextToken: String = null) {
              listEntityByEntityTypeAndPublishAt(entityType: $entityType, sortDirection: DESC, limit: 20, nextToken: $nextToken) {
                nextToken
                items {
                  description
                  rootSlugId
                  entityType
                  publishAt
                  slugId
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
                }
              }
            }
        """
        
        return GraphQLRequest<Items<EntityWithoutChildren>>(
            document: document,
            variables: ["entityType": entityType.rawValue, "nextToken": nextToken as Any],
            responseType: Items<EntityWithoutChildren>.self,
            decodePath: "listEntityByEntityTypeAndPublishAt"
        )
    }
}
