import Foundation
import Amplify
import AWSPluginsCore

extension GraphQLRequest {
    static func getDailyLifeScore(by parentId: String) async -> GraphQLRequest<List<DailyLifescore>> {
        let userId = await AuthSessionModel.getCurrentUser()?.userId ?? ""
        let operationName = "listDailyLifescoreByParentIdAndOwner"
        
        let document = """
            query ListDailyLifescoreByParentIdAndOwner($parentId: String!) {
              listDailyLifescoreByParentIdAndOwner(parentId: $parentId) {
                items {
                  averageScorePercentage
                  clarityScore
                  courageScore
                  createdAt
                  energyScore
                  id
                  influenceScore
                  moodScore
                  movementScore
                  necessityScore
                  nutritionScore
                  owner
                  parentId
                  productivityScore
                  sleepScore
                  updatedAt
                }
                nextToken
              }
            }
        """
        
        return GraphQLRequest<List<DailyLifescore>>(
            document: document,
            variables: ["parentId": parentId],
            responseType: List<DailyLifescore>.self,
            decodePath: operationName,
            authMode: AWSAuthorizationType.amazonCognitoUserPools
        )
    }
    
    static func listDailyLifeScoresByOwnerAndCreatedAt(_ daysAgo: Int, nextToken: String?) async -> GraphQLRequest<List<DailyLifescore>> {
        let userId = await AuthSessionModel.getCurrentUser()?.userId ?? ""
        let operationName = "listDailyLifescoreByOwnerAndCreatedAt"
        let now = Date().toAWSDateTime()
        let daysAgo = Date(timeIntervalSinceNow: TimeInterval(-daysAgo).days).toAWSDateTime()
        
        let document = """
            query ListDailyLifeScores($nextToken: String = null) {
                \(operationName)(
                    owner: "\(userId)::\(userId)",
                    sortDirection: ASC,
                    createdAt: { between: ["\(daysAgo)","\(now)"] },
                    nextToken: $nextToken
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
            }
        """
        
        return GraphQLRequest<List<DailyLifescore>>(
            document: document,
            variables: ["nextToken": nextToken as Any],
            responseType: List<DailyLifescore>.self,
            decodePath: operationName,
            authMode: AWSAuthorizationType.amazonCognitoUserPools
        )
    }
    
    static func listMonthlyLifeScoresByOwnerAndCreatedAt(_ daysAgo: Int, nextToken: String?) async -> GraphQLRequest<List<MonthlyLifescore>> {
        let userId = await AuthSessionModel.getCurrentUser()?.userId ?? ""
        let operationName = "listMonthlyLifescoreByOwnerAndCreatedAt"
        let now = Date().toAWSDateTime()
        let daysAgo = Date(timeIntervalSinceNow: TimeInterval(-daysAgo).days).toAWSDateTime()
        
        let document = """
            query ListMonthlyLifeScores($nextToken: String = null) {
                \(operationName)(
                    owner: "\(userId)::\(userId)",
                    sortDirection: ASC,
                    createdAt: { between: ["\(daysAgo)","\(now)"] },
                    nextToken: $nextToken
                )
                {
                  nextToken
                  items {
                      averageScorePercentage
                      createdAt
                      experienceScore
                      familyScore
                      financeScore
                      friendScore
                      healthScore
                      id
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
        
        return GraphQLRequest<List<MonthlyLifescore>>(
            document: document,
            variables: ["nextToken": nextToken as Any],
            responseType: List<MonthlyLifescore>.self,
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

