import Foundation
import Amplify

@Observable class LearnScreenModel {
    var courses: [any Searchable] = []
    var replays: [any Searchable] = []
    var recentlyPlayed: [RecentlyPlayed] = []
    var topPicks: [any Searchable] = []
    var trending: [any Searchable] = []
    var popular: [any Searchable] = []
    var masterclass: [any Searchable] = []
    var challenges: [any Searchable] = []
    var events: [any Searchable] = []
    var chpc: [any Searchable] = []
    var chpcReplays: [any Searchable] = []
    var ultra: [any Searchable] = []
    var ultraReplays: [any Searchable] = []
    var recommendationId: String?
    
    func onAppear() {
        Task {
            await fetchRecentlyPlayed()
        }
        
        Task {
            await fetchInitialLearnScreenEntities()
        }
        
        Task {
            await fetchDeferredLearnScreenEntities()
        }
    }
    
    func fetchInitialLearnScreenEntities() async {
        let response = await GrowthDayAPI.query(request: .getInitialLearnScreenEntities())
        
        if let courseResults = response?.courses {
            courses = getConcreteModels(for: courseResults)
        }
        
        if let replayResults = response?.replays {
            replays = getConcreteModels(for: replayResults)
        }
        
        if let eventResults = response?.events {
            events = getConcreteModels(for: eventResults)
        }
    }
    
    func fetchDeferredLearnScreenEntities() async {
        let response = await GrowthDayAPI.query(request: .getDeferredLearnScreenEntities())
        
        if let topPicksResults = response?.topPicks {
            topPicks = getConcreteModels(for: topPicksResults)
        }
        
        if let trendingResults = response?.trending {
            trending = getConcreteModels(for: trendingResults)
        }
        
        if let popularResults = response?.popular {
            popular = getConcreteModels(for: popularResults)
        }
        
        if let masterclassResults = response?.masterclass {
            masterclass = getConcreteModels(for: masterclassResults)
        }
        
        if let challengeResults = response?.challenges {
            challenges = getConcreteModels(for: challengeResults)
        }
        
        if let chpcResults = response?.chpc {
            chpc = getConcreteModels(for: chpcResults)
        }
        
        if let chpcReplaysResults = response?.chpcReplays {
            chpcReplays = getConcreteModels(for: chpcReplaysResults)
        }
        
        if let ultraResults = response?.ultra {
            ultra = getConcreteModels(for: ultraResults)
        }
        if let ultraReplaysResults = response?.ultraReplays {
            ultraReplays = getConcreteModels(for: ultraReplaysResults)
        }
    }
    
    private func getConcreteModels(for recommendedItems: RecommendedResult) -> [any Searchable] {
        guard let items = recommendedItems.items else { return [] }
        
        return items.compactMap {
            switch $0?.entityType {
            case .replay:
                Replay(from: $0!, recommendationId: recommendedItems.recommendationId)
            case .courseLesson:
                CourseLesson(from: $0!, recommendationId: recommendedItems.recommendationId)
            case .course:
                Course(from: $0!, recommendationId: recommendedItems.recommendationId)
            case .event:
                EventEntity(from: $0!, recommendationId: recommendedItems.recommendationId)
            case .challenge:
                Challenge(from: $0!, recommendationId: recommendedItems.recommendationId)
            case .growthRec:
                GrowthRecommendation(from: $0!, recommendationId: recommendedItems.recommendationId)
            default:
                nil
            }
        }
    }
    
    private func getConcreteModels(for searchResults: searchResults) -> [any Searchable] {
        guard let hits = searchResults.hits else { return [] }
        
        return hits.compactMap {
            switch $0?._source?.entityType {
            case .replay:
                Replay(from: ($0?._source)!)
            case .courseLesson:
                CourseLesson(from: ($0?._source)!)
            case .course:
                Course(from: ($0?._source)!)
            case .event:
                EventEntity(from: ($0?._source)!)
            case .challenge:
                Challenge(from: ($0?._source)!)
            case .growthRec:
                GrowthRecommendation(from: ($0?._source)!)
            default:
                nil
            }
        }
    }
    
    func fetchRecentlyPlayed() async {
        if let response = await GrowthDayAPI.query(request: .listRecentlyPlayed()) {
            recentlyPlayed = response.items
        }
    }
}
