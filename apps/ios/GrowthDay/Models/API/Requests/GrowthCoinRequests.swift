import Foundation
import AWSPluginsCore
import Amplify

extension GraphQLRequest {
    static func listGrowthCoinTransactionByOwnerAndCreatedAt(
        limit: Int? = 1,
        sortDirection: String? = "DESC"
    ) async -> GraphQLRequest<Items<GrowthCoinTransaction>> {
        let user = await AuthSessionModel.getCurrentUser()
        let owner = "\(user?.userId ?? "")"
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

        let variables: [String: Any] = [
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
        sortDirection: String? = "ASC",
        limit: Int? = 1
    ) async -> GraphQLRequest<Items<GrowthCoinTransaction>> {
        let user = await AuthSessionModel.getCurrentUser()
        let owner = "\(user?.userId ?? "")"
        let operationName = "listGrowthCoinTransactionByOwnerAndSourceEventAndCreatedAt"
        let document = """
        query ListGrowthCoinTransactionByOwnerAndSourceEventAndCreatedAt(
            $owner: String!,
            $sourceEventCreatedAt: ModelGrowthCoinTransactionGrowthCoinTransactionsByOwnerAndSourceEventAndCreatedAtCompositeKeyConditionInput,
            $sortDirection: ModelSortDirection,
            $limit: Int,
            $filter: ModelGrowthCoinTransactionFilterInput,
            $nextToken: String
        ) {
            \(operationName)(
                owner: $owner,
                sourceEventCreatedAt: $sourceEventCreatedAt,
                sortDirection: $sortDirection,
                limit: $limit,
                filter: $filter,
                nextToken: $nextToken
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
                nextToken
            }
        }
        """
        
        let variables: [String: Any] = [
            "owner": owner,
            "sourceEventCreatedAt": ["ge": ["sourceEvent": sourceEvent, "createdAt": createdAt]],
            "sortDirection": sortDirection as Any,
            "limit": limit as Any,
            "filter": ["sourceEvent": ["eq": sourceEvent]]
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
