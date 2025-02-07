import SwiftUI
import Amplify

@Observable
class Streaks {
    var streaks: [DashboardStreak] = []
    var activeCount: Int = 0
    var isStreakOptimisticallyUpdated: Bool = false
    var weeklyStreakStatus: [DailyStreakStatus] = []
    let dateFormatter = DateFormatter()

    @MainActor
    func onAppear() {
        Task {
            await updateStreaks()
            updateActiveCount()
            updateWeeklyStreakStatus()
        }
    }

    @MainActor
    func updateStreaks() async {
        if let response = await GrowthDayAPI.query(request: .listDashboardStreaks()) {
            streaks = response.elements
        }
    }

    @MainActor
    func updateActiveCount() {
        if let activeStreak = streaks.first {
            let calendar = Calendar.current
            let today = calendar.startOfDay(for: Date())
            let yesterday = calendar.date(byAdding: .day, value: -1, to: today)!
            let lastActiveDateString = activeStreak.lastActiveDate.iso8601FormattedString(format: .short)
            dateFormatter.dateFormat = "yyyy-MM-dd"
            if let lastActiveDate = dateFormatter.date(from: lastActiveDateString) {
                let isRecentlyActive = calendar.isDate(lastActiveDate, inSameDayAs: today) ||
                calendar.isDate(lastActiveDate, inSameDayAs: yesterday)

                if isRecentlyActive && activeStreak.count > activeCount {
                    activeCount = activeStreak.count
                    isStreakOptimisticallyUpdated = false
                }
            }
        }
    }

    @MainActor
    func updateWeeklyStreakStatus() {
        let activeDays = getActiveDays()
        let currentWeek = getCurrentWeek()
        let calendar = Calendar.current
        let today = calendar.startOfDay(for: Date())

        weeklyStreakStatus = currentWeek.map { date in
            var status: DailyStreakStatus = .incomplete

            if calendar.isDate(date, inSameDayAs: today) {
                withAnimation {
                    status = .current
                }
            }

            if activeDays.contains(where: {
                calendar.isDate($0, inSameDayAs: date)
            }) {
                withAnimation {
                    status = .complete
                }
            }

            return status
        }
    }

    @MainActor
    func addOptimisticStreak() {
        activeCount += 1
        isStreakOptimisticallyUpdated = true
        let calendar = Calendar.current
        let today = Date()
        var startDateString = calendar.startOfDay(for: today).formatted(as: "yyyy-MM-dd")

        guard let start = try? Temporal.Date(iso8601String: startDateString) else {
            return
        }
        
        streaks.append(
            DashboardStreak(
                startDate: start,
                lastActiveDate: start,
                count: 0,
                owner: ""
            )
        )

        updateWeeklyStreakStatus()
    }

    private func getActiveDays() -> Set<Date> {
        var activeDays: Set<Date> = []

        for streak in streaks {
            let calendar = Calendar.current
            let startDateString = streak.startDate.iso8601FormattedString(format: .short)
            dateFormatter.dateFormat = "yyyy-MM-dd"
            if let startDate = dateFormatter.date(from: startDateString) {
                let lastActiveDateString = streak.lastActiveDate.iso8601FormattedString(format: .short)
                if let lastActiveDate = dateFormatter.date(from: lastActiveDateString) {
                    let timeBetweenDays = calendar.dateComponents([.day], from: startDate, to: lastActiveDate).day ?? 0
                    if timeBetweenDays >= 0 {
                        for index in 0...timeBetweenDays {
                            if let activeDay = calendar.date(byAdding: .day, value: index, to: startDate) {
                                activeDays.insert(activeDay)
                            }
                        }
                    }
                }
            }
        }

        return activeDays
    }

    private func getCurrentWeek() -> [Date] {
        let calendar = Calendar.current
        let today = Date()
        var startDate = calendar.startOfDay(for: today)

        if calendar.component(.weekday, from: today) != 1 {
            startDate = calendar.nextDate(
                after: today,
                matching: DateComponents(weekday: 1),
                matchingPolicy: .nextTime,
                direction: .backward
            )!
        }

        var weekDates: [Date] = []

        for index in 0...6 {
            let newDate = calendar.date(byAdding: .day, value: index, to: startDate)!
            weekDates.append(calendar.startOfDay(for: newDate))
        }

        return weekDates
    }
}
