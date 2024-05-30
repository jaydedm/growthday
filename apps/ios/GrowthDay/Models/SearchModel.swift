import Foundation
import Amplify

class SearchModel: ObservableObject {
    @Published var query = ""
    @Published var debouncedQuery = ""
    @Published var searchResults: [any Searchable] = []
    @Published var nextToken: String?
    @Published var status: SearchStatus = .noQuery
    var total: Int?
    
    init() {
        $query
            .debounce(for: .seconds(0.3), scheduler: DispatchQueue.main)
            .assign(to: &$debouncedQuery)
    }
    
    func search(query: String, limit: Int? = 30, nextToken: String? = nil) async {
//        let response = await GrowthDayAPI.query(request: .searchEntities(query: query, limit: limit, nextToken: nextToken))
        
//        if let searchResponse = response?.searchEntities {
//            DispatchQueue.main.async { [weak self] in
//                if searchResponse.items.isEmpty {
//                    self?.trackSearch(query: query, resultCount: 0)
//                    self?.status = .noResults
//                    return
//                }
//                
//                self?.searchResults = searchResponse.items.compactMap {
//                    switch $0.entityType {
////                    case .replay:
////                        return Replay($0)
////                    case .course:
////                        return Course($0)
//                    default:
//                        return nil
//                    }
//                }
//                
//                self?.total = searchResponse.total
//                self?.nextToken = searchResponse.nextToken
//                self?.status = .success
//                self?.trackSearch(query: query, resultCount: searchResponse.total!)
//                self?.trackResults(results: searchResponse.items)
//            }
//        }
    }
    
    func nextPage(query: String, limit: Int? = 15, nextToken: String? = nil) async {
//        if (self.total == self.searchResults.count) { return }
//        let response = await GrowthDayAPI.query(request: .searchEntities(query: query, limit: limit, nextToken: nextToken))
//        
//        if let searchResponse = response?.searchEntities {
//            DispatchQueue.main.async { [weak self] in
//                searchResponse.items.forEach { item in
//                    switch item.entityType {
////                    case .replay:
////                        self?.searchResults.append(Replay(item))
////                    case .course:
////                        self?.searchResults.append(Course(item))
//                    default:
//                        return
//                    }
//                }
//                
//                self?.total = searchResponse.total
//                self?.nextToken = searchResponse.nextToken
//                self?.status = .success
//                self?.trackResults(results: searchResponse.items)
//            }
//        }
    }
    
    func trackSearch(query: String, resultCount: Int) {
        Analytics.track(event: Search(queryContent: query, resultCount: resultCount))
    }
    
    func trackResults(results: [Searchable]) {
        results.enumerated().forEach { index, result in
            Analytics.track(
                event: ElementVisible(
                    id: result.slugId, 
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
