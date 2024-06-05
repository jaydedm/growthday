import Foundation
import Amplify

extension GraphQLRequest {
    static func getCoursesAndReplays() -> GraphQLRequest<LearnScreenResponse> {
        let document = """
            query MyQuery {
              courses: listEntityByEntityTypeAndPublishAt(entityType: COURSE, sortDirection: DESC, limit: 20) {
                items {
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
              }
              replays: listEntityByEntityTypeAndPublishAt(entityType: REPLAY, sortDirection: DESC, limit: 20) {
                items {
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
              }
        """
            
        return GraphQLRequest<LearnScreenResponse>(
            document: document,
            responseType: LearnScreenResponse.self
        )
    }
}

struct LearnScreenResponse: Codable {
    var courses: Items<Course>
    var replays: Items<Replay>
}
