import Foundation
import Amplify

extension GraphQLRequest {
    static func searchEntities(query: String, pageStart: Int? = 0, pageSize: Int? = 15, enableSuggestions: Bool = false) -> GraphQLRequest<SearchEntitiesResponse> {
        let operationName = "searchEntities"
        let document = """
            query SearchEntities($query: String!, $pageStart: Int = 0, $pageSize: Int = 10, $enableSuggestions: Boolean = false) {
              \(operationName)(query: $query, pageStart: $pageStart, pageSize: $pageSize, enableSuggestions: $enableSuggestions) {
                suggest
                took
                total
                hits {
                  _source {
                    title
                    slugId
                    order
                    rootSlugId
                    entityType
                    visibility
                    images {
                      url
                      imageType
                    }
                  }
                }
              }
            }
        """
        
        return GraphQLRequest<SearchEntitiesResponse>(
            document: document,
            variables: [
                "query": query,
                "pageStart": pageStart as Any,
                "pageSize": pageSize as Any,
                "enableSuggestions": enableSuggestions
            ],
            responseType: SearchEntitiesResponse.self,
            decodePath: operationName
        )
    }
}

struct SearchHits: Codable {
    var _id: String?
    var _index: String?
    var _score: Float?
    var _source: EntityWithoutChildren
}

struct SearchEntitiesResponse: Codable {
    var hits: [SearchHits?]?
    var suggest: String?
    var took: Int?
    var total: Int?
}

struct SearchableResponse: Codable {
    var searchEntities: [Entity]
}
