import Foundation
import Amplify

class SearchModel: ObservableObject {
    @Published var query = ""
    @Published var debouncedQuery = ""
    @Published var searchResults: [any Searchable] = []
    @Published var nextToken: String?
    @Published var status: SearchStatus = .noQuery
    var total: Int?
    var operationName = "searchEntities"
    var document = """
            query SearchQuery($limit: Int = 15, $query: String!, $nextToken: String = null) {
              searchEntities(
                limit: $limit
                filter: {
                  and: [
                    {
                      or: [{ entityType: { eq: "REPLAY" } }, { entityType: { eq: "COURSE" } }]
                    }
                    {
                      or: [{ title: { matchPhrase: $query } }, { description: { matchPhrase: $query } }]
                    }
                  ]
                },
                nextToken: $nextToken
              ) {
                items {
                  id
                  slugId
                  title
                  description
                  entityType
                  entityVisibility
                  order
                  images(filter: { imageType: { eq: BACKGROUND } }) {
                    items {
                      id
                      url
                      imageType
                    }
                  }
                  playbackContents {
                    items {
                      locator
                      id
                      title
                      entityId
                      assetType
                    }
                  }
                  children {
                      items {
                        id
                        slugId
                        title
                        description
                        entityType
                        entityVisibility
                        order
                        images(filter: {imageType: {eq: BACKGROUND}}) {
                          items {
                            id
                            url
                            imageType
                          }
                        }
                      playbackContents(filter: {assetType: {eq: WISTIA_ID}}) {
                        items {
                          locator
                          id
                          title
                          entityId
                          assetType
                        }
                      }
                      children {
                        items {
                          id
                          slugId
                          title
                          description
                          entityType
                          entityVisibility
                          order
                          images(filter: {imageType: {eq: BACKGROUND}}) {
                            items {
                              id
                              url
                              imageType
                            }
                          }
                          playbackContents(filter: {assetType: {eq: WISTIA_ID}}) {
                            items {
                              locator
                              id
                              title
                              entityId
                              assetType
                            }
                          }
                        }
                      }
                    }
                  }
                }
                nextToken
                total
              }
            }
            """
    
    init() {
        $query
            .debounce(for: .seconds(0.3), scheduler: DispatchQueue.main)
            .assign(to: &$debouncedQuery)
    }
    
    func search(query: String, limit: Int? = 30, nextToken: String? = nil) async {
        do {
            let request = GraphQLRequest<SearchResponse>(
                document: document,
                variables: ["query": query, "limit": limit as Any, "nextToken": nextToken as Any],
                responseType: SearchResponse.self
            )
            
            let response = try await Amplify.API.query(request: request)
            
            switch response {
            case .success(let response):
                DispatchQueue.main.async { [weak self] in
                    if response.searchEntities.items.isEmpty {
                        self?.trackSearch(query: query, resultCount: 0)
                        self?.status = .noResults
                        return
                    }
                    
                    self?.searchResults = response.searchEntities.items.compactMap {
                        switch $0.entityType {
                        case .replay:
                            return Replay($0)
                        case .course:
                            return Course($0)
                        default:
                            return nil
                        }
                    }
                    self?.total = response.searchEntities.total
                    self?.nextToken = response.searchEntities.nextToken
                    self?.status = .success
                    self?.trackSearch(query: query, resultCount: response.searchEntities.total!)
                    self?.trackResults(results: response.searchEntities.items)
                }
            case .failure(let errorMessage):
                print("Failed SearchMediaQuery: \(errorMessage)")
            }
        } catch let error {
            print("Error unwrapping SearchMediaQuery response: \(error)")
        }
    }
    
    func nextPage(query: String, limit: Int? = 15, nextToken: String? = nil) async {
        do {
            if (self.total == self.searchResults.count) { return }
            
            let request = GraphQLRequest<SearchResponse>(
                document: document,
                variables: ["query": query, "limit": limit as Any, "nextToken": nextToken as Any],
                responseType: SearchResponse.self
            )
            
            let response = try await Amplify.API.query(request: request)
            switch response {
            case .success(let response):
                DispatchQueue.main.async { [weak self] in
                    response.searchEntities.items.forEach { item in
                        switch item.entityType {
                        case .replay:
                            self?.searchResults.append(Replay(item))
                        case .course:
                            self?.searchResults.append(Course(item))
                        default:
                            return
                        }
                    }
                    self?.total = response.searchEntities.total
                    self?.nextToken = response.searchEntities.nextToken
                    self?.status = .success
                    self?.trackResults(results: response.searchEntities.items)
                }
            case .failure(let errorMessage):
                print("Failed SearchMediaQuery: \(errorMessage)")
            }
        } catch let error {
            print("Error unwrapping SearchMediaQuery response: \(error)")
        }
    }
    
    func trackSearch(query: String, resultCount: Int) {
        Analytics.track(event: Search(queryContent: query, resultCount: resultCount))
    }
    
    func trackResults(results: [Searchable]) {
        results.enumerated().forEach { index, result in
            Analytics.track(
                event: ElementVisible(
                    id: result.id, 
                    type: .card,
                    index: index,
                    parentId: "Search Results",
                    name: result.title
                )
            )
        }
    }
    
    func reset() {
        self.query = ""
        self.debouncedQuery = ""
        self.nextToken = nil
        self.total = nil
        self.status = .noQuery
    }
}

enum SearchStatus {
    case noQuery
    case loadingResults
    case success
    case noResults
}

struct SearchResponse: Codable {
    let searchEntities: SearchableResponse
}
