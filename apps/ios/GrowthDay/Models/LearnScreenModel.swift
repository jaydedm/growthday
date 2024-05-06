import Foundation
import Amplify

@Observable class LearnScreenModel {
    var courses: [Course] = []
    var replays: [Replay] = []
    var recentPlayed: [RecentPlayed] = []
    
    init() {
        Task {
            await (
                fetchRecentlyPlayed(),
                fetchCoursesAndReplays()
            )
        }
    }
    
    func fetchCoursesAndReplays() async {
        let response = await GrowthDayAPI.query(request: .getCoursesAndReplays())
        
        if let courseEntities = response?.courses.items {
            courses = courseEntities.map { Course($0) }
        }
        
        if let replayEntities = response?.replays.items {
            replays = replayEntities.map { Replay($0) }
        }
    }
    
    func fetchRecentlyPlayed() async {
        guard let user = await AuthSessionModel.getCurrentUser() else { return }
        let response = await GrowthDayAPI.query(request: .getRecentPlayed(userId: user.userId))
        
        if let recentPlayedEntities = response?.items {
            recentPlayed = recentPlayedEntities
        }
    }
}

struct RecentPlayedResponse: Codable {
    var items: [RecentPlayed]
}

struct LearnScreenResponse: Codable {
    var courses: SearchableResponse
    var replays: SearchableResponse
}
