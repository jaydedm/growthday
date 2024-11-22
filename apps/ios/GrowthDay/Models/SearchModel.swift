import Foundation
import Amplify

class SearchModel: ObservableObject {
    @Published var query = ""
    @Published var debouncedQuery = ""
    @Published var searchResults: [any Searchable] = []
    @Published var resultCount: Int = 0
    @Published var status: SearchStatus = .noQuery
    var total: Int?
    
    init() {
        $query
            .debounce(for: .seconds(0.3), scheduler: DispatchQueue.main)
            .assign(to: &$debouncedQuery)
    }
    
    func search(query: String, limit: Int? = 30) async {
        if let searchResponse = await GrowthDayAPI.query(request: .searchEntities(query: query, pageStart: 0, pageSize: limit)) {
            DispatchQueue.main.async { [weak self] in
                guard searchResponse.hits != nil, let hits = searchResponse.hits else { return }
                
                if hits.isEmpty {
                    self?.trackSearch(query: query, resultCount: 0)
                    self?.status = .noResults
                    return
                }
                
                self?.searchResults = hits.compactMap {
                    switch $0?._source.entityType {
                    case .replay:
                        return Replay(from: $0!._source)
                    case .course:
                        return Course(from: $0!._source)
                    case .courseLesson:
                        return CourseLesson(from: $0!._source)
                    case .challenge:
                        return Challenge(from: $0!._source)
                    case .growthRec:
                        return GrowthRecommendation(from: $0!._source)
                    default:
                        return nil
                    }
                }
                
                self?.total = searchResponse.total
                self?.status = .success
                self?.trackSearch(query: query, resultCount: searchResponse.total!)
                self?.trackResults(results: hits)
            }
        } else {
            DispatchQueue.main.async { [weak self] in
                self?.status = .noResults
            }
        }
    }
    
    func nextPage(query: String, limit: Int? = 15) async {
        if (self.total == self.searchResults.count) { return }
        let response = await GrowthDayAPI.query(request: .searchEntities(query: query, pageStart: resultCount, pageSize: limit))
        
        if let searchResponse = response {
            DispatchQueue.main.async { [weak self] in
                searchResponse.hits?.forEach {
                    switch $0?._source.entityType {
                    case .replay:
                        self?.searchResults.append(Replay(from: $0!._source))
                    case .course:
                        self?.searchResults.append(Course(from: $0!._source))
                    case .courseLesson:
                        self?.searchResults.append(CourseLesson(from: $0!._source))
                    case .challenge:
                        self?.searchResults.append(Challenge(from: $0!._source))
                    case .growthRec:
                        self?.searchResults.append(GrowthRecommendation(from: $0!._source))
                    default:
                        return
                    }
                }
                
                self?.total = searchResponse.total
                self?.resultCount += limit ?? 15
                self?.status = .success
                self?.trackResults(results: searchResponse.hits ?? [])
            }
        }
    }
    
    func trackSearch(query: String, resultCount: Int) {
        Analytics.track(event: Search(queryContent: query, resultCount: resultCount))
    }
    
    func trackResults(results: [SearchHits?]) {
        guard !results.isEmpty else { return }
        results.enumerated().forEach { index, result in
            Analytics.track(
                event: ElementVisible(
                    id: result?._source.id ?? "",
                    type: .card,
                    index: index,
                    parentId: "Search Results",
                    name: result?._source.title ?? ""
                )
            )
        }
    }
    
    func reset() {
        self.query = ""
        self.debouncedQuery = ""
        self.resultCount = 0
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
