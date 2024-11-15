import Foundation
import Amplify

@Observable class LearnScreenModel {
    var courses: [Course] = []
    var replays: [Replay] = []
    var recentlyPlayed: [RecentlyPlayed] = []
    var topPicks: [any Searchable] = []
    var trending: [any Searchable] = []
    var popular: [any Searchable] = []
    var challenges: [Challenge] = []
    var events: [EventEntity] = []
    
    init() {
        Task {
            await fetchRecentlyPlayed()
        }
        
        Task {
            await (
                fetchLearnScreenEntities()
            )
        }
    }
    
    func fetchLearnScreenEntities() async {
        let response = await GrowthDayAPI.query(request: .getLearnScreenEntities())
        
        if let courseResults = response?.courses.items {
            courses = courseResults
        }
        
        if let replayResults = response?.replays.items {
            replays = replayResults
        }
        
        if let topPicksResults = response?.topPicks.items {
            topPicks = getConcreteModels(for: topPicksResults)
        }
        
        if let trendingResults = response?.trending.items {
            trending = getConcreteModels(for: trendingResults)
        }
        
        if let popularResults = response?.popular.items {
            popular = getConcreteModels(for: popularResults)
        }
        
        if let challengeResults = response?.challenges.items {
            challenges = challengeResults
        }
        
        if let eventResults = response?.events.items {
            events = eventResults
        }
    }
    
    private func getConcreteModels(for recommendedItems: [RecommendedItem?]) -> [any Searchable] {
        return recommendedItems.compactMap {
            switch $0?.entityType {
            case .replay:
                Replay(from: $0!)
            case .courseLesson:
                CourseLesson(from: $0!)
            case .course:
                Course(from: $0!)
            case .event:
                EventEntity(from: $0!)
            default:
                nil
            }
        }
    }
    
    func fetchRecentlyPlayed() async {
        let response = await GrowthDayAPI.query(request: .listRecentlyPlayed())
        
        if let recentlyPlayedEntities = response {
            recentlyPlayed = recentlyPlayedEntities.items.filter({item in item.entityType != .event})
        }
    }
}
