import Foundation
import Amplify

class MediaSearchModel: ObservableObject {
    @Published var query = ""
    @Published var debouncedQuery = ""
    @Published var searchResults: [MediaItem] = []
    @Published var nextToken: String?
    @Published var status: MediaSearchStatus = .noQuery
    var total: Int?
    var document = """
            query SearchQuery($limit: Int = 15, $query: String!, $nextToken: String = null) {
              searchMedia(
                limit: $limit
                filter: {
                  and: [
                    {
                      or: [{ mediaType: { eq: "REPLAY" } }, { mediaType: { eq: "COURSE" } }]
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
                  title
                  description
                  mediaType
                  images(filter: { imageType: { eq: BACKGROUND } }) {
                    items {
                      url
                    }
                  }
                  playbackContents {
                    items {
                      locator
                      assetType
                    }
                  }
                  childRelationships {
                    medias {
                      items {
                        id
                        title
                        description
                        images(filter: {imageType: {eq: BACKGROUND}}) {
                          items {
                            url
                          }
                        }
                      playbackContents(filter: {assetType: {eq: WISTIA_ID}}) {
                        items {
                          locator
                          assetType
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
            let request = GraphQLRequest<SearchQueryResponse>(
                document: document,
                variables: ["query": query, "limit": limit as Any, "nextToken": nextToken as Any],
                responseType: SearchQueryResponse.self
            )
            
            let response = try await Amplify.API.query(request: request)
            
            switch response {
            case .success(let response):
                DispatchQueue.main.async { [weak self] in
                    if response.searchMedia.items.isEmpty {
                        self?.trackSearch(query: query, resultCount: 0)
                        self?.status = .noResults
                        return
                    }
                    
                    self?.searchResults = response.searchMedia.items
                    self?.total = response.searchMedia.total
                    self?.nextToken = response.searchMedia.nextToken
                    self?.status = .success
                    self?.trackSearch(query: query, resultCount: response.searchMedia.total)
                    self?.trackResults(results: response.searchMedia.items)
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
            
            let request = GraphQLRequest<SearchQueryResponse>(
                document: document,
                variables: ["query": query, "limit": limit as Any, "nextToken": nextToken as Any],
                responseType: SearchQueryResponse.self
            )
            
            let response = try await Amplify.API.query(request: request)
            switch response {
            case .success(let response):
                DispatchQueue.main.async { [weak self] in
                    self?.searchResults.append(contentsOf: response.searchMedia.items)
                    self?.total = response.searchMedia.total
                    self?.nextToken = response.searchMedia.nextToken
                    self?.status = .success
                    self?.trackResults(results: response.searchMedia.items)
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
    
    func trackResults(results: [MediaItem]) {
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

enum MediaSearchStatus {
    case noQuery
    case loadingResults
    case success
    case noResults
}

struct SearchMediaResponse: Codable {
    let items: [MediaItem]
    let nextToken: String?
    let total: Int
}

struct SearchQueryResponse: Codable {
    let searchMedia: SearchMediaResponse
}
