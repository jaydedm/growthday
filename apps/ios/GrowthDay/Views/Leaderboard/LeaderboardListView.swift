import SwiftUI

struct LeaderboardListView: View {
    @Environment(Leaderboards.self) private var leaderboards
    @Binding var leaderboard: [SyncLeaderboard]
    var onScrollEnd: (() -> Void)?
    var type: LeaderboardType = .streaks

    let february1st2025: Date = {
        var components = DateComponents()
        components.year = 2025
        components.month = 2
        components.day = 1
        components.hour = 0
        components.minute = 0
        components.second = 0
        return Calendar.current.date(from: components)!
    }()
    
    var body: some View {
        LazyVStack(alignment: .leading, spacing: 0) {
            listHeader
            
            Divider()
            
            if leaderboard.count > 0 {
                leaderboardList
            } else {
                emptyStateContent
            }
        }
        .onChange(of: leaderboards.selectedMonth) {
            Task {
                await leaderboards.getStreaksLeaderboard()
            }
        }
    }
    
    @ViewBuilder
    private var listHeader: some View {
        HStack {
            Text("#")
                .typography(.body)
                .padding(.trailing, 24)
            
            Text("Name")
                .typography(.body)
            
            Spacer()
            
            if type.isMonthSelectable && Date() >= february1st2025 {
                LeaderboardMonthPicker()
            } else {
                Text("This Month")
                    .typography(.body)
            }
        }
        .padding(.horizontal, 20)
        .padding(.vertical, 12)
        .background(.elevation1)
    }
    
    @ViewBuilder
    private var leaderboardList: some View {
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
                            EmptyView()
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
    
    @ViewBuilder
    var emptyStateContent: some View {
        VStack(spacing: 24) {
            Image(type.imageName)
                .resizable()
                .aspectRatio(contentMode: .fit)
                .frame(height: 56)
                .padding(.top, 60)
            
            Text(type.emptyMessage)
                .typography(.bodySmall)
                .foregroundStyle(.textSecondary)
                .padding(.horizontal, 24)
                .multilineTextAlignment(.center)
            
            Spacer()
        }
        .frame(height: 400)
        .background(.elevation1)
    }
}

enum LeaderboardType {
    case streaks, coins, referrals
    
    var isMonthSelectable: Bool {
        switch self {
        case .streaks:
            true
        case .coins:
            false
        case .referrals:
            false
        }
    }
    
    var imageName: String {
        switch self {
        case .streaks:
            "grayStreakFire"
        case .coins:
            "grayGrowthCoin"
        case .referrals:
            "dollarSign"
        }
    }
    
    var emptyMessage: String {
        switch self {
        case .streaks:
            "The new month has just begun! Be the first to complete your daily growth streaks and lead the way!"
        case .coins:
            "Kick off the month strong! Complete activities in GrowthDay to start earning coins and get your spot on the leaderboard."
        case .referrals:
            "Rise and shine! It's the first of the month—time to share GrowthDay and spark your path to success! Fresh month, fresh momentum! Lead with GrowthDay, inspire others, and watch your impact (and earnings) grow!"
        }
    }
}
