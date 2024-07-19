import Foundation
import AWSPluginsCore
import Amplify

extension GraphQLRequest {
    static func searchJournals(query: String, journalType: [String]? = nil, from: Int? = 0, size: Int? = 10, sortDirections: [String]? = ["DESC"], sortFields:[String]? = ["datetime"]) -> GraphQLRequest<[Journal]> {
        let operationName = "searchJournals"
        let document = """
        query ($query: String, $journalType: [String], $fields: [String], $sortFields: [String], $sortDirections: [String], $from: Int, $size: Int) {
          \(operationName)(
            query: $query
            journalType: $journalType
            fields: $fields
            sortFields: $sortFields
            sortDirections: $sortDirections
            from: $from
            size: $size
          ) {
            id
            journalType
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
}
