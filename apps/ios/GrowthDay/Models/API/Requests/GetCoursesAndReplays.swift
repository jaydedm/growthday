import Foundation
import Amplify

extension GraphQLRequest {
    static func getCoursesAndReplays() -> GraphQLRequest<LearnScreenResponse> {
        let document = """
            query MyQuery {
              courses: searchEntities(entityType: ["COURSE"], size: 10) {
                description
                rootSlugId
                entityType
                slugId
                title
                order
                visibility
                images {
                  url
                  imageType
                }
              }
              replays: searchEntities(entityType: ["REPLAY"], size: 10) {
                description
                rootSlugId
                entityType
                slugId
                title
                visibility
                assets {
                  items {
                    id
                    locator
                    assetType
                  }
                }
                images {
                  url
                  imageType
                }
              }
            }
        """
            
        return GraphQLRequest<LearnScreenResponse>(
            document: document,
            responseType: LearnScreenResponse.self
        )
    }
}
