import Foundation
import Amplify

@Observable class LearnScreenModel {
    var courses: [Course] = []
    var replays: [Replay] = []
    var recentlyPlayed: [RecentlyPlayed] = []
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
        
        if let challengeResults = response?.challenges.items {
            challenges = challengeResults
        }
        
        if let eventResults = response?.events.items {
            events = eventResults
        }
    }
    
    func fetchRecentlyPlayed() async {
        let response = await GrowthDayAPI.query(request: .listRecentlyPlayed())
        
        if let recentlyPlayedEntities = response {
            recentlyPlayed = recentlyPlayedEntities.items.filter({item in item.entityType != .event})
        }
    }
}
