import SwiftUI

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
        let calendar = Calendar.current
        let today = calendar.startOfDay(for: Date())
        let yesterday = calendar.date(byAdding: .day, value: -1, to: today)!
        
        let activeStreak = streaks.first { streak in
            let lastActiveDate = streak.lastActiveDate.foundationDate
            let lastActiveDay = calendar.startOfDay(for: lastActiveDate)
            return lastActiveDay == today || lastActiveDay == yesterday
        }
        
        activeCount = activeStreak?.count ?? 0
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
            let startDate = streak.startDate.foundationDate
            let lastActiveDate = streak.lastActiveDate.foundationDate
            let calendar = Calendar.current
            
            let dateInterval = lastActiveDate.timeIntervalSince(startDate)
            
            if dateInterval > 0 {
                var currentDate = startDate
                for index in 0...Int(dateInterval) {
                    activeDays.insert(calendar.startOfDay(for: currentDate))
                    currentDate = calendar.date(byAdding: .day, value: index, to: currentDate)!
                }
            } else {
                activeDays.insert(startDate)
            }
        }

        return activeDays
    }

    private func getCurrentWeek() -> [Date] {
        let calendar = Calendar.current
        let today = Date()
        
        let nextSaturday = calendar.nextDate(
            after: today,
            matching: DateComponents(weekday: 7),
            matchingPolicy: .nextTime
        )!
        
        let previousSunday = calendar.date(byAdding: .day, value: -6, to: nextSaturday)!
        
        var weekDates: [Date] = []
        
        for index in 0...6 {
            let newDate = calendar.date(byAdding: .day, value: index, to: previousSunday)!
            weekDates.append(calendar.startOfDay(for: newDate))
        }
        
        return weekDates
    }
}
