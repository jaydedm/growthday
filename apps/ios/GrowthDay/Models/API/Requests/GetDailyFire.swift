import Foundation
import Amplify

extension GraphQLRequest {
    /// Query extension to fetch the latest Daily Fire.
    static func getDailyFire() -> GraphQLRequest<Items<DailyFire>> {
        let operationName = "listEntityByEntityTypeAndPublishAt"
        var document: String {
          """
              query GetDailyFire {
                listEntityByEntityTypeAndPublishAt(entityType: DAILYFIRE, sortDirection: DESC, limit: 5) {
                  items {
                    description
                    entityType
                    slugId
                    title
                    assets {
                      items {
                        locator
                        id
                        assetType
                      }
                    }
                  }
                }
              }
          """
        }
        
        return GraphQLRequest<Items<DailyFire>>(
            document: document,
            responseType: Items<DailyFire>.self,
            decodePath: operationName
        )
    }
}
