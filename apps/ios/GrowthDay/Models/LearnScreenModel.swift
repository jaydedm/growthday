import Foundation
import Amplify

@Observable class LearnScreenModel {
    var courses: [Course] = []
    var replays: [Replay] = []
    var recentPlayed: [RecentlyPlayed] = []
    
    init() {
        Task {
            await (
//                fetchRecentlyPlayed(),
                fetchCoursesAndReplays()
            )
        }
    }
    
    func fetchCoursesAndReplays() async {
        let response = await GrowthDayAPI.query(request: .getCoursesAndReplays())
        
        if let courseResults = response?.courses {
            courses = courseResults
        }
        
        if let replayResults = response?.replays {
            replays = replayResults
        }
    }
    
    func fetchRecentlyPlayed() async {
        guard let user = await AuthSessionModel.getCurrentUser() else { return }
//        let response = await GrowthDayAPI.query(request: .getRecentlyPlayed(userId: user.userId))
        
//        if let recentPlayedEntities = response?.items {
//            recentPlayed = recentPlayedEntities
//        }
    }
}

struct RecentlyPlayedResponse: Codable {
    var items: [RecentlyPlayed]
}

struct LearnScreenResponse: Codable {
    var courses: [Course]
    var replays: [Replay]
}
