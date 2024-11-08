import Foundation
import Amplify

extension GraphQLRequest {
    static func getDashboardMedia(dailyFireId: String?, featuredVideoId: String?) -> GraphQLRequest<DashboardResponse> {
        let operationName = "getEntity"
        var document: String {
          """
              query DashboardMediaQuery($dailyFireId: ID!, $featuredVideoId: ID!) {
                dailyFire: getEntity(id: $dailyFireId) {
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
                featuredVideo: getEntity(id: $featuredVideoId) {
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
        
        return GraphQLRequest<DashboardResponse>(
            document: document,
            variables: [
                "dailyFireId": dailyFireId ?? "",
                "featuredVideoId": featuredVideoId ?? ""
            ],
            responseType: DashboardResponse.self
        )
    }
}

struct DashboardResponse: Codable {
    var dailyFire: DailyFire
    var featuredVideo: FeaturedVideo
}
