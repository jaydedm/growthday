import SwiftUI

extension HeroCarousel {
    @Observable
    class ViewModel {
        var recentlyPlayed: [RecentlyPlayed] = []
        var selectedTabBarItem = TabBarItem(
            text: "Recommended For You"
        )
        
        var tabBarItems: [TabBarItem] {
            if recentlyPlayed.isEmpty {
                [TabBarItem(text: "Recommended For You")]
            } else {
                [
                    TabBarItem(text: "Recommended For You"),
                    TabBarItem(text: "Continue Watching")
                ]
            }
        }
        
        @MainActor
        func fetchRecentlyPlayed() async {
            let response = await GrowthDayAPI.query(request: .listRecentlyPlayed())
            
            if let recentlyPlayedEntities = response {
                recentlyPlayed = recentlyPlayedEntities.items
            }
        }
    }
}
