import Foundation
import Amplify
import AWSPluginsCore

extension GraphQLRequest {
    static func getInitialLearnScreenEntities() async -> GraphQLRequest<LearnScreenInitialResponse> {
        let isUserCHPCOrULTRA = await RevenueCatService.hasValidEntitlement(Entitlement.chpcOrUltra)
        let userEntitlements = await RevenueCatService.customerInfo()?.entitlements.all.map { $0.key } ?? []
        let document = """
        query GetInitialLearnScreenEntities {
          courses: \(browseEntities(for: .course, userEntitlements: userEntitlements))
          replays: \(browseEntities(for: .replay, sortField: "startTime", userEntitlements: userEntitlements))
          events: \(browseEntities(for: .event, sortField: "startTime", sortDirection: "ASC", userEntitlements: userEntitlements))
        }
        """

        return GraphQLRequest<LearnScreenInitialResponse>(
            document: document,
            responseType: LearnScreenInitialResponse.self,
            authMode: AWSAuthorizationType.amazonCognitoUserPools
        )
    }
    
    static func getDeferredLearnScreenEntities() async -> GraphQLRequest<LearnScreenDeferredResponse> {
        let isUserCHPCOrULTRA = await RevenueCatService.hasValidEntitlement(Entitlement.chpcOrUltra)
        let userEntitlements = await RevenueCatService.customerInfo()?.entitlements.all.map { $0.key } ?? []
        let document = """
        query GetDeferredLearnScreenEntities {
          topPicks: \(getDocument(for: .topPicks))
          trending: \(getDocument(for: .trendingNow))
          popular: \(getDocument(for: .mostPopular))
          masterClass: \(browseEntities(for: .course, tags: ["masterclass"], userEntitlements: userEntitlements))
          challenges: \(browseEntities(for: .challenge, userEntitlements: userEntitlements))
          chpc: \(browseEntities(for: .course, tags: ["chpc"], userEntitlements: userEntitlements))
          chpcReplays: \(browseEntities(for: .replay, tags: ["chpc"], userEntitlements: userEntitlements))
          ultra: \(browseEntities(for: .course, tags: ["ultra"], userEntitlements: userEntitlements))
          ultraReplays: \(browseEntities(for: .replay, tags: ["ultra"], sortField: "startTime", userEntitlements: userEntitlements))
        }
        """

        return GraphQLRequest<LearnScreenDeferredResponse>(
            document: document,
            responseType: LearnScreenDeferredResponse.self,
            authMode: AWSAuthorizationType.amazonCognitoUserPools
        )
    }
    
    static func browseEntity(for entityType: EntityType, tags: [String] = [], liveState: EntityLiveState? = nil, pageSize: Int? = 12, pageStart: Int = 0, sortField: String? = "publishAt", sortDirection: String? = "DESC") async -> GraphQLRequest<searchResults> {
        let userEntitlements = await RevenueCatService.customerInfo()?.entitlements.all.map { $0.key }
        let document = """
        query BrowseEntities {
          \(browseEntities(
                for: entityType,
                tags: tags,
                liveState: liveState,
                pageSize: pageSize,
                pageStart: pageStart,
                sortField: sortField,
                sortDirection: sortDirection,
                userEntitlements: userEntitlements ?? []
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
    
    private static func browseEntities(for entityType: EntityType, tags: [String] = [], liveState: EntityLiveState? = nil, pageSize: Int? = 12, pageStart: Int = 0, sortField: String? = "publishAt", sortDirection: String? = "DESC", userEntitlements: [String] = []) -> String {
        let doc = """
          browseEntities(tags: \(tags), entityType: "\(entityType.rawValue)", liveState: "\(liveState != nil ? "\(liveState!.rawValue)" : "")", pageSize: \(pageSize!), pageStart: \(pageStart), sortField: "\(sortField!)", sortDirection: "\(sortDirection!)", userEntitlements: \(userEntitlements)) {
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

struct LearnScreenInitialResponse: Codable {
    var courses: searchResults
    var replays: searchResults
    var events: searchResults
}

struct LearnScreenDeferredResponse: Codable {
    var topPicks: RecommendedResult
    var trending: RecommendedResult
    var popular: RecommendedResult
    var masterclass: searchResults?
    var challenges: searchResults
    var chpc: searchResults?
    var chpcReplays: searchResults?
    var ultra: searchResults?
    var ultraReplays: searchResults?
}
