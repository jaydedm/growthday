import SwiftUI
import BrazeKit
import Kingfisher

struct LeaderboardStreaksView: View {
    @Environment(Streaks.self) private var streaks
    @Environment(Leaderboards.self) private var leaderboards
    @State var incentiveBrazeCard: Braze.ContentCard?
    @State private var monthlyStreakCount: Int = 0

    var body: some View {
        @Bindable var leaderboardsBinding = leaderboards

        ScrollView {
            Spacer(minLength: 24)

            streakCard
                .padding(.horizontal, 24)

            Spacer(minLength: 24)

            incentiveCard
                .padding(.horizontal, 24)

            Spacer(minLength: 24)

            LeaderboardListView(
                leaderboard: $leaderboardsBinding.streaksLeaderboard,
                onScrollEnd: {
                    Task {
                        if leaderboardsBinding.streaksLeaderboard.count < leaderboardsBinding.leaderboardLimit &&
                            leaderboards.streaksNextToken != nil {
                            await leaderboards.loadMoreStreaksLeaderboards()
                        }
                    }
                }
            )
        }
        .refreshable {
            Task {
                await leaderboards.getStreaksLeaderboard()
            }
        }
        .background(.backgroundSecondary)
    }

    @ViewBuilder
    private var streakCard: some View {
        VStack {
            HStack {
                Text("Highest Streak this Month")
                    .typography(.heading5)
                    .fontWeight(.bold)
                    .foregroundStyle(.textPrimary)

                Spacer()

                HStack {
                    Text("\(monthlyStreakCount)")
                        .typography(.heading3)
                        .fontWeight(.bold)
                        .foregroundStyle(.textPrimary)
                        .onAppear {
                            updateMonthlyStreakCount()
                        }
                        .onChange(of: leaderboards.ownerLeaderboard?.highestStreakCount) {
                            updateMonthlyStreakCount()
                        }
                        .onChange(of: streaks.isStreakOptimisticallyUpdated) {
                            updateMonthlyStreakCount()
                        }

                    Image(systemName: "flame.fill")
                        .resizable()
                        .frame(width: 16, height: 20)
                        .foregroundColor(.orange)
                }
                .padding(.horizontal, 8)
                .padding(.vertical, 12)
            }
        }
        .padding(.horizontal, 16)
        .padding(.vertical, 20)
        .background {
            RoundedRectangle(cornerRadius: 8)
                .fill(.elevation1)
        }
        .shadow(color: .black.opacity(0.1), radius: 15, x: 0, y: 10)
        .onFirstAppear {
            Task {
                await leaderboards.getOwnerLeaderboard()
            }
        }
    }

    @ViewBuilder
    private var incentiveCard: some View {
        VStack {
            HStack {
                VStack {
                    if let incentiveBrazeCard,
                       let imageUrl = incentiveBrazeCard.imageURL {
                        KFImage(imageUrl)
                            .resizable()
                            .aspectRatio(contentMode: .fit)
                            .frame(width: 90, height: 90)
                    }
                }

                Spacer()

                VStack(alignment: .leading) {
                    Text("This Month's Incentive")
                        .typography(.body)
                        .fontWeight(.bold)
                        .foregroundStyle(.textPrimary)

                    Text("Earn streaks by completing all the tasks on your dashboard. Leaderboard resets every month. Coin earnings factor into streak ties.")
                        .typography(.bodySmall)
                        .foregroundStyle(.textSecondary)
                        .multilineTextAlignment(.leading)
                }
            }
        }
        .padding(.horizontal, 16)
        .padding(.vertical, 20)
        .background {
            RoundedRectangle(cornerRadius: 8)
                .fill(.elevation1)
        }
        .shadow(color: .black.opacity(0.1), radius: 15, x: 0, y: 10)
        .onFirstAppear {
            loadBrazeCards()
        }
    }

    private func loadBrazeCards() {
        if let streakCards = BrazeService.cards(for: .streaks) {
            incentiveBrazeCard = streakCards.first
        }
    }
    
    private func updateMonthlyStreakCount() {
        if streaks.isStreakOptimisticallyUpdated {
            monthlyStreakCount = (leaderboards.ownerLeaderboard?.highestStreakCount ?? 0) + 1
        } else {
            monthlyStreakCount = leaderboards.ownerLeaderboard?.highestStreakCount ?? 0
        }
    }
}
