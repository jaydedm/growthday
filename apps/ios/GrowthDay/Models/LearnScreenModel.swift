import Foundation
import Amplify

@Observable class LearnScreenModel {
    var courses: [Course] = []
    var replays: [Replay] = []
    var recentlyPlayed: [RecentlyPlayed] = []
    
    init() {
        Task {
            await fetchRecentlyPlayed()
        }
        
        Task {
            await (
                fetchCoursesAndReplays()
            )
        }
    }
    
    func fetchCoursesAndReplays() async {
        let response = await GrowthDayAPI.query(request: .getCoursesAndReplays())
        
        if let courseResults = response?.courses.items {
            courses = courseResults
        }
        
        if let replayResults = response?.replays.items {
            replays = replayResults
        }
    }
    
    func fetchRecentlyPlayed() async {
        let response = await GrowthDayAPI.query(request: .listRecentlyPlayed())
        
        if let recentlyPlayedEntities = response {
            recentlyPlayed = recentlyPlayedEntities.items
        }
    }
}
