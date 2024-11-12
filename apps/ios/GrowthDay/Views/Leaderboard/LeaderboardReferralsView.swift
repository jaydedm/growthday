import SwiftUI

struct LeaderboardReferralsView: View {
    @Environment(Leaderboards.self) private var leaderboards
    var body: some View {
        @Bindable var leaderboardBinding = leaderboards
        
        ScrollView {
            LeaderboardListView(
                leaderboard: $leaderboardBinding.referralsLeaderboard,
                onScrollEnd: {
                    Task {
                        if leaderboards.referralsNextToken != nil {
                            await leaderboards.loadMoreReferralsLeaderboards()
                        }
                    }
                }
            )
        }
        .refreshable {
            Task {
                await leaderboards.getReferralLeaderboard()
            }
        }
        .background(.backgroundSecondary)
    }
}
