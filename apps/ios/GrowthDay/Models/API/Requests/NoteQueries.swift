import Foundation
import AWSPluginsCore
import Amplify

extension GraphQLRequest {
    static func searchNotes(query: String, entityType: EntityType? = nil, from: Int? = 0, size: Int? = 10, sortDirections: [String]? = ["DESC"], sortFields:[String]? = ["createdAt"], pinned: Bool? = false) -> GraphQLRequest<[Note]> {
        let operationName = "searchNotes"
        let document = """
        query ($query: String, $entityType: [String], $fields: [String], $sortFields: [String], $sortDirections: [String], $from: Int, $size: Int) {
          \(operationName)(
            query: $query
            entityType: $entityType
            fields: $fields
            sortFields: $sortFields
            sortDirections: $sortDirections
            from: $from
            size: $size
          ) {
            id
            content
            pinned
            entityPosition
            entityType
            entityId
            owner
            createdAt
            updatedAt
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
        
        if let entityType = entityType {
            variables["entityType"] = entityType.rawValue.trim()
        }
        
//        if pinned == true {
//            variables["pinned"] = true
//        }
        
        return GraphQLRequest<[Note]>(
            document: document,
            variables: variables,
            responseType: [Note].self,
            decodePath: operationName,
            authMode: AWSAuthorizationType.amazonCognitoUserPools
        )
    }
    
    static func listNotesByOwner(
        sortDirection: String? = "DESC",
        limit: Int? = 10,
        nextToken: String?
    ) async -> GraphQLRequest<Items<Note>> {
        let user = await AuthSessionModel.getCurrentUser()

        let operationName = "listNotesByOwner"
        let document = """
        query ($owner: String!, $sortDirection: ModelSortDirection, $limit: Int, $nextToken: String = null) {
          \(operationName)(
            owner: $owner
            sortDirection: $sortDirection
            limit: $limit
            nextToken: $nextToken
          ) {
            items {
              content
              createdAt
              entityId
              entityPosition
              entityType
              id
              owner
              pinned
              updatedAt
            }
            nextToken
          }
        }
        """
        
        let variables: [String: Any] = [
            "owner":  "\(user?.userId ?? "")::\(user?.userId ?? "")" as Any,
            "sortDirection": sortDirection as Any,
            "limit": limit as Any,
            "nextToken": nextToken as Any
        ]
        
        return GraphQLRequest<Items<Note>>(
            document: document,
            variables: variables,
            responseType: Items<Note>.self,
            decodePath: operationName,
            authMode: AWSAuthorizationType.amazonCognitoUserPools
        )
    }
}
