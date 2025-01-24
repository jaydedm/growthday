import Foundation
import SwiftUI

struct DashboardStreakCard: View {
    @Environment(Streaks.self) private var streaks
    var horizontalPadding = 20.0
    
    var body: some View {
        NavigationLink(destination: LeaderboardScreen()) {
            VStack {
                HStack {
                    HStack(spacing: 6) {
                        Text("\(streaks.activeCount)")
                            .typography(.heading5)
                            .foregroundColor(.textPrimary)
                        Image(systemName: "flame.fill")
                            .resizable()
                            .frame(width: 16, height: 20)
                            .foregroundColor(.orange)
                    }
                    
                    if UIDevice.isIPhone {
                        Spacer()
                    }
                    VStack {
                        Rectangle()
                            .frame(width: 1, height: 36)
                            .foregroundColor(.neutral200)
                    }
                    
                    if UIDevice.isIPhone {
                        Spacer()
                    }
                    
                    ForEach(DaysOfWeekEnum.allCases, id: \.self) { day in
                        if let status = streaks.weeklyStreakStatus[safe: DaysOfWeekEnum.allCases.firstIndex(of: day)!] {
                            HStack {
                                VStack {
                                    Text(day.abbreviation)
                                        .foregroundStyle(textColor(for: status))
                                        .typography(.caption)
                                }
                                .frame(width: 32, height: 32)
                                .background {
                                    Circle()
                                        .strokeBorder(strokeColor(for: day, status: status), lineWidth: 1)
                                        .background(Circle().foregroundColor(circleColor(for: status)))
                                }
                            }
                        }
                    }
                    
                    if UIDevice.isIPhone {
                        Spacer()
                    }
                }
            }
            .frame(height: 60)
            .padding(.horizontal, horizontalPadding)
            .background(.elevation1)
        }
    }
    
    private func strokeColor(for day: DaysOfWeekEnum, status: DailyStreakStatus) -> Color {
        status == .current ? .accent : .clear
    }
    
    private func textColor(for status: DailyStreakStatus) -> Color {
        switch status {
            case .incomplete:
                return .textSecondary
            case .current:
                return .accent
            case .complete:
                return .white
        }
    }
    
    private func circleColor(for status: DailyStreakStatus) -> Color {
        switch status {
            case .incomplete:
                return .neutral300
            case .current:
                return .clear
            case .complete:
                return .accent
        }
    }
}
