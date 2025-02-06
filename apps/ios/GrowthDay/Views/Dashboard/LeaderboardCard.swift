import SwiftUI

struct LeaderboardCard: View {
    @State private var leaderboards = Leaderboards()
    @Environment(Streaks.self) private var streaks
    @State private var monthlyStreakCount: Int = 0
    
    private func updateMonthlyStreakCount() {
        if streaks.isStreakOptimisticallyUpdated {
            monthlyStreakCount = (leaderboards.ownerLeaderboard?.highestStreakCount ?? 0) + 1
        } else {
            monthlyStreakCount = leaderboards.ownerLeaderboard?.highestStreakCount ?? 0
        }
    }

    var body: some View {
        NavigationLink(destination: { LeaderboardScreen() }) {
            VStack {
                HStack {
                    Text("Streaks and Leaderboard")
                        .typography(.heading5)
                        .fontWeight(.bold)
                        .foregroundStyle(.textPrimary)

                    Spacer()

                    Image(systemName: "arrow.right")
                        .resizable()
                        .frame(width: 18, height: 14)
                        .foregroundColor(.blue)
                }

                HStack {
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
                    .background {
                        RoundedRectangle(cornerRadius: 6)
                            .stroke(.neutral300, lineWidth: 1)
                    }

                    VStack(alignment: .leading) {
                        Text("Highest Streak This Month")
                            .typography(.body)
                            .fontWeight(.bold)
                            .foregroundStyle(.textPrimary)

                        Text("Complete your next daily growth streak!")
                            .typography(.caption)
                            .fontWeight(.bold)
                            .foregroundStyle(.textSecondary)
                    }

                    Spacer()
                }
            }
            .onFirstAppear {
                Task {
                    await leaderboards.getOwnerLeaderboard()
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
    }
}

#Preview {
    LeaderboardCard()
        .environment(Streaks())
        .padding()
}
