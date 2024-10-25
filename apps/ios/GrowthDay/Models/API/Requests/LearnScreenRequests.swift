import Foundation
import Amplify

extension GraphQLRequest {
    static func getLearnScreenEntities() -> GraphQLRequest<LearnScreenResponse> {
        let document = """
        query GetCoursesAndReplaysAndChallenges {
          courses: listEntityByEntityTypeAndPublishAt(entityType: COURSE, sortDirection: DESC, limit: 20) {
            items {
              description
              rootEntityId
              entityType
              id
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
              rootEntityId
              entityType
              id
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
              rootEntityId
              entityType
              id
              title
              visibility
              images {
                url
                imageType
              }
              socialProof {
                parentId
                joinCount
              }  
              startTime
              validUntil
              children {
                entities {
                  items {
                    id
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
