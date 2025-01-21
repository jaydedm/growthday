import Foundation
import AWSPluginsCore
import Amplify

extension GraphQLRequest {

    static func searchJournals(query: String, journalType: [String]? = nil, from: Int? = 0, size: Int? = 10, sortDirections: [String]? = ["DESC"], sortFields:[String]? = ["datetime"]) -> GraphQLRequest<[Journal]> {
        let operationName = "searchJournals"
        let document = """
        query ($query: String, $journalType: [String], $sortFields: [String], $sortDirections: [String], $from: Int, $size: Int) {
          \(operationName)(
            query: $query
            journalType: $journalType
            sortFields: $sortFields
            sortDirections: $sortDirections
            from: $from
            size: $size
          ) {
            id
            journalType
            parentId
            datetime
            responses
            customPrompts
            images {
              height
              width
              s3Key
            }
          }
        }
        """

        var variables: [String: Any] = [
            "query": query,
            "from": from as Any,
            "size": size as Any,
            "sortDirections": sortDirections as Any,
            "sortFields": sortFields as Any,
        ]

        if let journalType = journalType {
            variables["journalType"] = journalType
        }

        return GraphQLRequest<[Journal]>(
            document: document,
            variables: variables,
            responseType: [Journal].self,
            decodePath: operationName,
            authMode: AWSAuthorizationType.amazonCognitoUserPools
        )
    }

    static func listJournalByOwner(
        sortDirection: String? = "DESC",
        limit: Int? = 10,
        nextToken: String?
    ) async -> GraphQLRequest<Items<Journal>> {
        let user = await AuthSessionModel.getCurrentUser()

        let operationName = "listJournalByOwner"
        let document = """
        query ($owner: String!, $sortDirection: ModelSortDirection, $limit: Int, $nextToken: String = null) {
          \(operationName)(
            owner: $owner
            sortDirection: $sortDirection
            limit: $limit
            nextToken: $nextToken
          ) {
            items {
              id
              owner
              images {
                height
                width
                s3Key
              }
              datetime
              journalType
              customPrompts
              parentId
              responses
              createdAt
            }
            nextToken
          }
        }
        """

        let variables: [String: Any] = [
            "owner":  "\(user?.userId ?? "")" as Any,
            "sortDirection": sortDirection as Any,
            "limit": limit as Any,
            "nextToken": nextToken as Any
        ]

        return GraphQLRequest<Items<Journal>>(
            document: document,
            variables: variables,
            responseType: Items<Journal>.self,
            decodePath: operationName,
            authMode: AWSAuthorizationType.amazonCognitoUserPools
        )
    }


    static func listJournalByOwnerAndParentId(
           parentId: String,
           sortDirection: String? = "DESC",
           limit: Int? = 1000,
           nextToken: String?
       ) async -> GraphQLRequest<Items<Journal>> {
           let user = await AuthSessionModel.getCurrentUser()

           let operationName = "listJournalByOwnerAndParentId"
           let document = """
           query \(operationName)($owner: String!, $parentId: ModelStringKeyConditionInput, $sortDirection: ModelSortDirection, $limit: Int, $nextToken: String) {
             \(operationName)(
               owner: $owner
               parentId: $parentId
               parentId: $parentId
               sortDirection: $sortDirection
               limit: $limit
               nextToken: $nextToken
             ) {
               items {
                   id
                   owner
                   images {
                     height
                     width
                     s3Key
                   }
                   datetime
                   journalType
                   customPrompts
                   responses
                   createdAt
                   parentId
               }
               nextToken
             }
           }
           """

           let variables: [String: Any] = [
               "owner":  "\(user?.userId ?? "")" as Any,
               "parentId": [
                "eq": parentId
               ],
               "sortDirection": sortDirection as Any,
               "limit": limit as Any,
               "nextToken": nextToken as Any
           ]

           return GraphQLRequest<Items<Journal>>(
               document: document,
               variables: variables,
               responseType: Items<Journal>.self,
               decodePath: operationName,
               authMode: AWSAuthorizationType.amazonCognitoUserPools
           )
       }

}
