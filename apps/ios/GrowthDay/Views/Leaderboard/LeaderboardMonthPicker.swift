import SwiftUI

struct LeaderboardMonthPicker: View {
    @Environment(Leaderboards.self) private var leaderboards
    
    private var availableMonths: [Date] {
        let calendar = Calendar.current
        let currentDate = Date()
        
        return [
            currentDate,
            calendar.date(byAdding: .month, value: -1, to: currentDate)!        
        ]
    }
    
    var body: some View {
        Menu {
            ForEach(availableMonths, id: \.self) { date in
                Button {
                    leaderboards.selectedMonth = date
                } label: {
                    let isSelected = calendar.isDate(date, equalTo: leaderboards.selectedMonth, toGranularity: .month)
                    Text(date.formatted(as: "MMMM yyyy"))
                        .typography(.body)
                        .foregroundStyle(isSelected ? .blue : .textPrimary)
                }
            }
        } label: {
            HStack {
                Text(leaderboards.selectedMonth.formatted(as: "MMMM yyyy"))
                    .typography(.body)
                Image(systemName: "chevron.down")
                    .font(.caption)
            }
            .foregroundStyle(.textPrimary)
        }
    }
    
    private let calendar = Calendar.current
}
