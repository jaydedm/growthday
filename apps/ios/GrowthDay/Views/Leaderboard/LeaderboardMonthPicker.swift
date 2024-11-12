import SwiftUI

struct LeaderboardMonthPicker: View {
    @Environment(Leaderboards.self) private var leaderboards
    
    private var availableMonths: [Date] {
        let calendar = Calendar.current
        let currentDate = Date()
        
        return (0..<12).compactMap { monthsAgo in
            calendar.date(byAdding: .month, value: -monthsAgo, to: currentDate)
        }
    }
    
    var body: some View {
        Menu {
            ForEach(availableMonths, id: \.self) { date in
                Button {
                    leaderboards.selectedMonth = date
                } label: {
                    let isSelected = calendar.isDate(date, equalTo: leaderboards.selectedMonth, toGranularity: .month)
                    Text(date.formatted(.dateTime.month(.wide)))
                        .typography(.body)
                        .foregroundStyle(isSelected ? .blue : .textPrimary)
                }
            }
        } label: {
            HStack {
                Text(leaderboards.selectedMonth.formatted(.dateTime.month(.wide)))
                    .typography(.body)
                Image(systemName: "chevron.down")
                    .font(.caption)
            }
            .foregroundStyle(.textPrimary)
        }
    }
    
    private let calendar = Calendar.current
}
