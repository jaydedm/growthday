import Foundation
import AWSPluginsCore
import Amplify

extension GraphQLRequest {
    static func listGrowthCoinTransactionByOwnerAndCreatedAt(
        limit: Int? = 1,
        sortDirection: String? = "DESC"
    ) async -> GraphQLRequest<Items<GrowthCoinTransaction>> {
        let user = await AuthSessionModel.getCurrentUser()
        let owner = "\(user?.userId ?? "")::\(user?.userId ?? "")"
        let operationName = "listGrowthCoinTransactionByOwnerAndCreatedAt"
        let document = """
        query ($owner: String!, $sortDirection: ModelSortDirection, $limit: Int) {
          \(operationName)(
            owner: $owner
            sortDirection: $sortDirection
            limit: $limit
          ) {
            items {
              id
              coinsAdded
              startBalance
              endBalance
              createdAt
              source
              sourceEvent
              owner
              updatedAt
            }
          }
        }
        """

        var variables: [String: Any] = [
            "owner": owner,
            "sortDirection": sortDirection as Any,
            "limit": limit as Any
        ]

        return GraphQLRequest<Items<GrowthCoinTransaction>>(
            document: document,
            variables: variables,
            responseType: Items<GrowthCoinTransaction>.self,
            decodePath: operationName,
            authMode: AWSAuthorizationType.amazonCognitoUserPools
        )
    }
    
    static func listGrowthCoinTransactionBySourceEventAndCreatedAt(
        sourceEvent: String,
        createdAt: String,
        sortDirection: String? = "DESC",
        limit: Int? = 1
    ) -> GraphQLRequest<Items<GrowthCoinTransaction>> {
        
        let operationName = "listGrowthCoinTransactionBySourceEventAndCreatedAt"
        let document = """
        query ($sourceEvent: GrowthCoinTransactionSourceEvent!, $createdAt: ModelStringKeyConditionInput, $sortDirection: ModelSortDirection, $limit: Int) {
          \(operationName)(
            sourceEvent: $sourceEvent
            createdAt: $createdAt
            sortDirection: $sortDirection
            limit: $limit
          ) {
            items {
              id
              coinsAdded
              startBalance
              endBalance
              createdAt
              source
              sourceEvent
              owner
              updatedAt
            }
          }
        }
        """
        
        var variables: [String: Any] = [
            "sourceEvent": sourceEvent,
            "sortDirection": sortDirection as Any,
            "limit": limit as Any,
            "createdAt": ["ge": createdAt]
        ]
        
        
        return GraphQLRequest<Items<GrowthCoinTransaction>>(
            document: document,
            variables: variables,
            responseType: Items<GrowthCoinTransaction>.self,
            decodePath: operationName,
            authMode: AWSAuthorizationType.amazonCognitoUserPools
        )
    }
}
