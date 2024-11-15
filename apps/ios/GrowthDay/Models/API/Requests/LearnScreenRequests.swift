import Foundation
import Amplify
import AWSPluginsCore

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
          topPicks: \(getDocument(for: .topPicks))
          trending: \(getDocument(for: .trendingNow))
          popular: \(getDocument(for: .mostPopular))
          events: listEntityByEntityTypeAndPublishAt(entityType: EVENT, sortDirection: DESC, limit: 20) {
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
              startTime
              validUntil
              liveState
              duration            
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
            responseType: LearnScreenResponse.self,
            authMode: AWSAuthorizationType.amazonCognitoUserPools
        )
    }
    
    static func getDocument(for recommenderType: GetRecommendationsRecommenderType) -> String {
        return """
          getRecommendations(recommenderType: \(recommenderType.rawValue)) {
            items {
              visibility
              validUntil
              updatedAt
              title
              tags
              startTime
              rootEntityId
              requiredEntitlements
              redirectId
              publishAt
              parentId
              order
              liveState
              images {
                width
                url
                imageType
                height
              }
              id
              entityType
              enforceEntitlementsAt
              duration
              description
              createdAt
            }
            recommendationId
          }
        """
    }
}

struct LearnScreenResponse: Codable {
    var courses: Items<Course>
    var replays: Items<Replay>
    var topPicks: RecommendedResult
    var trending: RecommendedResult
    var popular: RecommendedResult
    var challenges: Items<Challenge>
    var events: Items<EventEntity>
}
