import SwiftUI

enum LeaderboardType {
    case streaks, coins, referrals
}

struct LeaderboardListView: View {
    @Environment(Leaderboards.self) private var leaderboards
    @Binding var leaderboard: [SyncLeaderboard]
    var isMonthSelectable: Bool = false
    var onScrollEnd: (() -> Void)?
    var type: LeaderboardType = .streaks
    
    var body: some View {
        LazyVStack(alignment: .leading, spacing: 0) {
            HStack {
                Text("#")
                    .typography(.body)
                    .padding(.trailing, 24)
                
                Text("Name")
                    .typography(.body)
                
                Spacer()
                
                if isMonthSelectable {
                    LeaderboardMonthPicker()
                } else {
                    Text("This Month")
                        .typography(.body)
                }
            }
            .padding(.horizontal, 20)
            .padding(.vertical, 12)
            .background(.elevation1)
            
            Divider()
            
            if leaderboard.count > 0 {
                Rectangle()
                    .fill(.blue50)
                    .frame(maxWidth: .infinity, maxHeight: 12)
                
                ForEach(Array(leaderboard.enumerated()), id: \.element.owner) { index, item in
                    if let name = item.profile?.displayName {
                        let itemBackgroundColor: Color = index < 10 ? .blue50 : .elevation1
                        
                        VStack {
                            HStack {
                                Text("\(index + 1)")
                                    .typography(.body)
                                    .padding(.trailing, 24)
                                
                                Text(name)
                                    .typography(.body)
                                
                                Spacer()
                                
                                switch type {
                                case .streaks:
                                    Text("\(item.highestStreakCount)")
                                        .typography(.body)
                                case .coins:
                                    Text("\(item.totalCoinsCount)")
                                        .typography(.body)
                                case .referrals:
                                    Text("\(item.totalReferralsCount)")
                                        .typography(.body)
                                }
                            }
                            .padding(.horizontal, 20)
                            .padding(.vertical, 12)
                        }
                        .background(itemBackgroundColor)
                        .onAppear {
                            if index == leaderboard.count - 2 {
                                onScrollEnd?()
                            }
                        }
                    }
                }                
            }
        }
        .onChange(of: leaderboards.selectedMonth) {
            Task {
                await leaderboards.getStreaksLeaderboard()
            }
        }
    }
}
