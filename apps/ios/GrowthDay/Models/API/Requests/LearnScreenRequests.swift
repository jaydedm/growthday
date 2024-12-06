import Foundation
import Amplify
import AWSPluginsCore

extension GraphQLRequest {
    static func getLearnScreenEntities() -> GraphQLRequest<LearnScreenResponse> {
        let document = """
        query GetCoursesAndReplaysAndChallenges {
          courses: \(browseEntities(for: .course))
          replays: \(browseEntities(for: .replay))
          topPicks: \(getDocument(for: .topPicks))
          trending: \(getDocument(for: .trendingNow))
          popular: \(getDocument(for: .mostPopular))
          masterclass: \(browseEntities(for: .course, tags: ["masterclass"]))
          events: \(browseEntities(for: .event, sortField: "startTime", sortDirection: "ASC"  ))
          challenges: \(browseEntities(for: .challenge))
        }
        """

        return GraphQLRequest<LearnScreenResponse>(
            document: document,
            responseType: LearnScreenResponse.self,
            authMode: AWSAuthorizationType.amazonCognitoUserPools
        )
    }
    
    static func browseEntity(for entityType: EntityType, tags: [String] = [], liveState: EntityLiveState? = nil, pageSize: Int? = 12, pageStart: Int = 0, sortField: String? = "publishAt", sortDirection: String? = "DESC") -> GraphQLRequest<searchResults> {
        let document = """
        query BrowseEntities {
          \(browseEntities(
                for: entityType,
                tags: tags,
                liveState: liveState,
                pageSize: pageSize,
                pageStart: pageStart,
                sortField: sortField,
                sortDirection: sortDirection
            ))
        }
        """

        return GraphQLRequest<searchResults>(
            document: document,
            responseType: searchResults.self,
            decodePath: "browseEntities",
            authMode: AWSAuthorizationType.amazonCognitoUserPools
        )
    }
    
    private static func browseEntities(for entityType: EntityType, tags: [String] = [], liveState: EntityLiveState? = nil, pageSize: Int? = 12, pageStart: Int = 0, sortField: String? = "publishAt", sortDirection: String? = "DESC") -> String {
        let doc = """
          browseEntities(tags: \(tags), entityType: "\(entityType.rawValue)", liveState: "\(liveState != nil ? "\(liveState!.rawValue)" : "")", pageSize: \(pageSize!), pageStart: \(pageStart), sortField: "\(sortField!)", sortDirection: "\(sortDirection!)") {
            total
            took
            suggest
            hits {
              _id
              _index
              _score
              _source {
                createdAt
                description
                duration
                enforceEntitlementsAt
                entityType
                id
                liveState
                order
                parentId
                publishAt
                redirectId
                requiredEntitlements
                rootEntityId
                startTime
                tags
                title
                updatedAt
                validUntil
                visibility
                images {
                  height
                  imageType
                  url
                  width
                }
              }
            }
          }
        """
        
        return doc
    }
    
    private static func getDocument(for recommenderType: GetRecommendationsRecommenderType) -> String {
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
    var courses: searchResults
    var replays: searchResults
    var topPicks: RecommendedResult
    var trending: RecommendedResult
    var popular: RecommendedResult
    var masterclass: searchResults
    var challenges: searchResults
    var events: searchResults
}
