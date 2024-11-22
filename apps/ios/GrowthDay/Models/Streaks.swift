import SwiftUI
import Amplify

@Observable
class Streaks {
    var streaks: [DashboardStreak] = []
    var activeCount: Int = 0
    var weeklyStreakStatus: [DailyStreakStatus] = []
    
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
            streaks.append(contentsOf: response.elements)
        }
    }
    
    @MainActor
    func updateActiveCount() {
        if let activeStreak = streaks.first {
            let calendar = Calendar.current
            let today = calendar.startOfDay(for: Date())
            let lastActive = calendar.startOfDay(for: calendar.date(byAdding: .day, value: 1, to: activeStreak.lastActiveDate.foundationDate)!)
            
            let isRecentlyActive = calendar.isDate(lastActive, inSameDayAs: today) ||
            calendar.isDate(lastActive, inSameDayAs: calendar.date(byAdding: .day, value: -1, to: today)!)
            
            if isRecentlyActive && activeStreak.count > activeCount {
                activeCount = activeStreak.count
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
            if calendar.isDate(date, inSameDayAs: today) {
                return .current
            }
            
            return activeDays.contains(where: {
                calendar.isDate($0, inSameDayAs: calendar.date(byAdding: .day, value: -1, to: date)!)
            }) ? .complete : .incomplete
        }
    }

    private func getActiveDays() -> Set<Date> {
        var activeDays: Set<Date> = []
        
        for streak in streaks {
            let calendar = Calendar.current
            let startDate = calendar.startOfDay(for: streak.startDate.foundationDate)
            let lastActiveDate = calendar.startOfDay(for: streak.lastActiveDate.foundationDate)
            
            let timeBetweenDays = calendar.dateComponents([.day], from: startDate, to: lastActiveDate).day ?? 0
            
            for index in 0...timeBetweenDays {
                activeDays.insert(calendar.date(byAdding: .day, value: index, to: startDate)!)
            }
        }

        return activeDays
    }

    private func getCurrentWeek() -> [Date] {
        let calendar = Calendar.current
        let today = Date()
        
        let previousSunday = calendar.nextDate(
            after: today,
            matching: DateComponents(weekday: 1),
            matchingPolicy: .nextTime,
            direction: .backward
        )!
        
        var weekDates: [Date] = []
        
        for index in 0...6 {
            let newDate = calendar.date(byAdding: .day, value: index, to: previousSunday)!
            weekDates.append(calendar.startOfDay(for: newDate))
        }
        
        return weekDates
    }
}
