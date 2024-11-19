import Foundation
import Amplify

extension GraphQLRequest {

    static func getDailyFire(id: String) -> GraphQLRequest<DailyFire> {
        let operationName = "getEntity"
        var document: String {
          """
              query GetDailyFire($id: ID!) {
                getEntity(id: $id) {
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
          """
        }
        
        return GraphQLRequest<DailyFire>(
            document: document,
            variables: ["id": id],
            responseType: DailyFire.self,
            decodePath: operationName
        )
    }
}
