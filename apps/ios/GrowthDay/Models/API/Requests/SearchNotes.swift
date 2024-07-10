import Foundation
import AWSPluginsCore
import Amplify

extension GraphQLRequest {
    static func searchNotes(query: String, entityType: EntityType? = nil, from: Int? = 0, size: Int? = 10, sortDirections: [String]? = ["DESC"], sortFields:[String]? = ["createdAt"]) -> GraphQLRequest<[Note]> {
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
        
        return GraphQLRequest<[Note]>(
            document: document,
            variables: variables,
            responseType: [Note].self,
            decodePath: operationName,
            authMode: AWSAuthorizationType.amazonCognitoUserPools
        )
    }
}
