import SwiftUI

struct LeaderboardCoinsView: View {
    @Environment(Leaderboards.self) private var leaderboards
    @Environment(UserProfileViewModel.self) private var userProfileViewModel
    
    var body: some View {
        @Bindable var leaderboardBinding = leaderboards
        
        ScrollView {
            listHeader

            LeaderboardListView(
                leaderboard: $leaderboardBinding.coinsLeaderboard,
                onScrollEnd: {
                    Task {
                        if leaderboards.coinsNextToken != nil {
                            await leaderboards.loadMoreCoinsLeaderboards()
                        }
                    }
                },
                type: .coins
            )
        }
        .refreshable {
            Task {
                await leaderboards.getCoinsLeaderboard()
                await leaderboards.getOwnerLeaderboard()
                await userProfileViewModel.refetch()
            }
        }
        .background(.backgroundSecondary)
    }
    
    @ViewBuilder
    var listHeader: some View {
        VStack(spacing: 24) {
            HStack(spacing: 12) {
                VStack(alignment: .leading, spacing: 4) {
                    Text("This Month")
                        .typography(.body)
                        .foregroundStyle(.textPrimary)
                    
                    Text("\(Date().formatted(as: "MMM yyyy"))")
                        .typography(.bodySmall)
                        .foregroundStyle(.textSecondary)
                        .padding(.bottom, 2)
                    
                    HStack(spacing: 4) {
                        Image("growthcoin")
                            .resizable()
                            .frame(width: 20, height: 20)
                        
                        if let coinCount = leaderboards.ownerLeaderboard?.totalCoinsCount {
                            Text("\(coinCount)")
                                .typography(.heading4)
                        }
                    }
                }
                .task{
                    await leaderboards.getOwnerLeaderboard()
                }
                .frame(maxWidth: .infinity, alignment: .leading)
                .padding()
                .background(.elevation1)
                .cornerRadius(12)
                .shadow(color: .black.opacity(0.1), radius: 15, x: 0, y: 10)
                
                VStack(alignment: .leading, spacing: 4) {
                    Text("Total Coins")
                        .typography(.body)
                        .foregroundStyle(.textPrimary)
                    
                    if let userCreatedDate = userProfileViewModel.userProfile?.createdAt?.foundationDate.formatted(as: "MMM yyyy") {
                        Text("Since \(userCreatedDate)")
                            .typography(.bodySmall)
                            .foregroundStyle(.textSecondary)
                            .padding(.bottom, 2)
                    }
                    
                    HStack(spacing: 4) {
                        Image("growthcoin")
                            .resizable()
                            .frame(width: 20, height: 20)
                        
                        if let coinCount = userProfileViewModel.userProfile?.totalCoinsCount {
                            Text("\(coinCount)")
                                .typography(.heading4)
                        }
                    }
                }
                .task{
                    await userProfileViewModel.refetch()
                }
                .frame(maxWidth: .infinity, alignment: .leading)
                .padding()
                .background(.elevation1)
                .cornerRadius(12)
                .shadow(color: .black.opacity(0.1), radius: 15, x: 0, y: 10)
            }
            .padding(.horizontal, 24)
            
            Text("To receive Coins in GrowthDay, just complete journal entries, challenges, and courses. You also receive a coin for attending our official workshops. These coins are important because they can become tie-breakers for Streak rewards and swag.")
                .typography(.bodySmall)
                .multilineTextAlignment(.center)
                .frame(maxWidth: .infinity)
                .padding()
                .background(.elevation1)
                .cornerRadius(12)
                .shadow(color: .black.opacity(0.1), radius: 15, x: 0, y: 10)
                .padding(.horizontal, 24)
        }
        .padding(.vertical, 24)
    }
}
