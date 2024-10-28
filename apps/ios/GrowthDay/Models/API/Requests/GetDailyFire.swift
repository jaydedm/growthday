import Foundation
import Amplify

extension GraphQLRequest {
    /// Query extension to fetch the latest Daily Fire.
    static func getDailyFire(id: String) -> GraphQLRequest<DailyFire> {
        let operationName = "getEntity"
        var document: String {
          """
              query MyQuery($id: ID!) {
                getEntity(id: $id) {
                  id
                  entityType
                  description
                  duration
                  enforceEntitlementsAt
                  requiredEntitlements
                  title
                  assets(filter: {assetType: {eq: AUDIO_URL}}) {
                    items {
                      locator
                      id
                      assetType
                    }
                  }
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
