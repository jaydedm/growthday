import Foundation
import Amplify

extension GraphQLRequest {
    static func getDailyFire() -> GraphQLRequest<SearchEntitiesResponse> {
        var operationName = "searchEntities"
        var document: String {
          """
              query MyQuery($currentDate: String) {
                \(operationName)(filter: {entityType: {eq: "DAILYFIRE"}, publishAt: { lte: $currentDate, exists: true }}, sort: {field: publishAt}, limit: 1) {
                  nextToken
                  items {
                    entityType
                    id
                    slugId
                    title
                    description
                    entityVisibility
                    order
                    publishAt
                    playbackContents {
                      items {
                        locator
                        id
                        title
                        entityId
                        assetType
                      }
                    }
                  }
                }
              }
          """
        }
        
        let timezone = TimeZone.current
        let dateFormatter = DateFormatter()
        dateFormatter.dateFormat = "yyyy-MM-dd"
        dateFormatter.timeZone = TimeZone.current
        let now = Date()
        let date = dateFormatter.string(from: now)
        
        return GraphQLRequest<SearchEntitiesResponse>(
            document: document,
            variables: ["currentDate": date],
            responseType: SearchEntitiesResponse.self
        )
    }
}
