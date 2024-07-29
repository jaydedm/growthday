import Foundation
import Amplify
import AWSPluginsCore

extension GraphQLRequest {
    static func listDailyLifeScoresByOwnerAndCreatedAt(_ daysAgo: Int, nextToken: String?) async -> GraphQLRequest<Items<DailyLifescore>> {
        let userId = await AuthSessionModel.getCurrentUser()?.userId ?? ""
        let operationName = "listDailyLifeScoresByOwnerAndCreatedAt"
        let timeSinceDate = Date(timeIntervalSinceNow: TimeInterval(daysAgo).days)
        
        let document = """
            query ListDailyLifeScores {
                \(operationName)(
                    owner: "\(userId)::\(userId)",
                    sortDirection: ASC,
                    createdAt: { between: ["\(Temporal.DateTime(timeSinceDate))","\(Temporal.DateTime.now())"] }
                )
            {
              items {
                id
                averageScorePercentage
                clarityScore
                courageScore
                createdAt
                energyScore
                influenceScore
                moodScore
                movementScore
                necessityScore
                nutritionScore
                productivityScore
                sleepScore
                owner
              }
              nextToken
            }
        """
        
        return GraphQLRequest<Items<DailyLifescore>>(
            document: document,
            responseType: Items<DailyLifescore>.self,
            decodePath: operationName,
            authMode: AWSAuthorizationType.amazonCognitoUserPools
        )
    }
    
    static func listMonthlyLifeScoresByOwnerAndCreatedAt(_ daysAgo: Int, nextToken: String?) async -> GraphQLRequest<Items<DailyLifescore>> {
        let userId = await AuthSessionModel.getCurrentUser()?.userId ?? ""
        let operationName = "listMonthlyLifeScoresByOwnerAndCreatedAt"
        let timeSinceDate = Date(timeIntervalSinceNow: TimeInterval(daysAgo).days)
        
        let document = """
            query ListDailyLifeScores {
                \(operationName)(
                    owner: "\(userId)::\(userId)",
                    sortDirection: ASC,
                    createdAt: { between: ["\(Temporal.DateTime(timeSinceDate))","\(Temporal.DateTime.now())"] }
                )
            {
              items {
                id
                averageScorePercentage
                createdAt
                experienceScore
                familyScore
                financeScore
                friendScore
                healthScore
                learningScore
                mentalAndEmotionalScore
                missionScore
                owner
                partnerAndLoveScore
                spiritScore
              }
              nextToken
            }
        """
        
        return GraphQLRequest<Items<DailyLifescore>>(
            document: document,
            responseType: Items<DailyLifescore>.self,
            decodePath: operationName,
            authMode: AWSAuthorizationType.amazonCognitoUserPools
        )
    }
    
    static func listDailyAndMonthlyLifeScores() async -> GraphQLRequest<JSONValue> {
        let userId = await AuthSessionModel.getCurrentUser()?.userId ?? ""
        let now = Date().toAWSDateTime()
        let thirtyDaysAgo = Date(timeIntervalSinceNow: TimeInterval(-30).days).toAWSDateTime()
        let sixMonthsAgo = Date(timeIntervalSinceNow: TimeInterval(-180).days).toAWSDateTime()
        
        let document = """
            query listDailyAndMonthlyLifeScores {
              daily: listDailyLifescoreByOwnerAndCreatedAt(
                    owner: "\(userId)::\(userId)",
                    sortDirection: ASC,
                    createdAt: { between: ["\(thirtyDaysAgo)","\(now)"] }
                ) {
                items {
                  id
                  averageScorePercentage
                  createdAt
                  owner
                  clarityScore
                  courageScore
                  energyScore
                  influenceScore
                  moodScore
                  movementScore
                  necessityScore
                  nutritionScore
                  productivityScore
                  sleepScore
                }
              }
              monthly: listMonthlyLifescoreByOwnerAndCreatedAt(
                    owner: "\(userId)::\(userId)",
                    sortDirection: ASC,
                    createdAt: { between: ["\(sixMonthsAgo)","\(now)"] }
                ) {
                items {
                  id
                  averageScorePercentage
                  createdAt
                  experienceScore
                  familyScore
                  financeScore
                  friendScore
                  healthScore
                  learningScore
                  mentalAndEmotionalScore
                  missionScore
                  owner
                  partnerAndLoveScore
                  spiritScore
                }
              }
            }
        """
        
        return GraphQLRequest<JSONValue>(
            document: document,
            responseType: JSONValue.self,
            authMode: AWSAuthorizationType.amazonCognitoUserPools
        )
    }
}

