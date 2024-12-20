import Foundation
import AWSPluginsCore
import Amplify

extension GraphQLRequest {
    static func searchNotes(query: String, entityType: EntityType? = nil, from: Int? = 0, size: Int? = 10, sortDirections: [String]? = ["DESC"], sortFields:[String]? = ["createdAt"], pinned: Bool? = false) -> GraphQLRequest<[Note]> {
        let operationName = "searchNotes"
        let document = """
        query SearchNotes($query: String, $entityType: [String], $sortFields: [String], $sortDirections: [String], $from: Int, $size: Int, $pinnedState: SearchNotesPinnedState) {
          \(operationName)(query: $query, entityType: $entityType, sortFields: $sortFields, sortDirections: $sortDirections, from: $from, size: $size, pinnedState: $pinnedState) {
            parentId
            parentType
            content
            pinnedState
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

        if pinned == true {
            variables["pinnedState"] = true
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
