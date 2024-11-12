import SwiftUI

struct LeaderboardCoinsView: View {
    @Environment(Leaderboards.self) private var leaderboards
    
    var body: some View {
        @Bindable var leaderboardBinding = leaderboards
        
        ScrollView {
            LeaderboardListView(
                leaderboard: $leaderboardBinding.coinsLeaderboard,
                onScrollEnd: {
                    Task {
                        if leaderboards.coinsNextToken != nil {
                            await leaderboards.loadMoreCoinsLeaderboards()
                        }
                    }
                }
            )
        }
        .refreshable {
            Task {
                await leaderboards.getCoinsLeaderboard()
            }
        }
        .background(.backgroundSecondary)
    }
}
