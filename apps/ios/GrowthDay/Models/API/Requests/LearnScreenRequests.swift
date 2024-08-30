import Foundation
import Amplify

extension GraphQLRequest {
    static func getLearnScreenEntities() -> GraphQLRequest<LearnScreenResponse> {
        let document = """
        query GetCoursesAndReplaysAndChallenges {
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
              images {
                url
                imageType
              }
            }
          }
          challenges: listEntityByEntityTypeAndPublishAt(entityType: CHALLENGE, sortDirection: DESC, limit: 20) {
            items {
              description
              rootSlugId
              entityType
              slugId
              title
              visibility
              images {
                url
                imageType
              }
              startTime
              validUntil
              children {
                entities {
                  items {
                    slugId
                  }
                }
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
    var challenges: Items<Challenge>
}
