import SwiftUI
import Foundation

@Observable
class CalendarViewModel {
    private let calendar = Calendar.current
    private(set) var selectedDate = Date()
    var currentWeek: WeekData?
    var selectedWeek: WeekData?
    
    func initialize() {
        let currentDate = Date()
        let calendar = Calendar.current
        let components = calendar.dateComponents([.weekday], from: currentDate)
        let daysToSubtract = (components.weekday! - calendar.firstWeekday + 7) % 7
        let weekStart = calendar.date(byAdding: .day, value: -daysToSubtract, to: currentDate)!
        let days = (0...6).compactMap { dayOffset in
            calendar.date(byAdding: .day, value: dayOffset, to: weekStart)
        }
        self.selectedDate = currentDate
        self.selectedWeek = WeekData(weekStart: weekStart, days: days)
        self.currentWeek = WeekData(weekStart: weekStart, days: days)
    }
    
    func getWeekStart(from date: Date, calendar: Calendar = Calendar.current) -> Date {
        let components = calendar.dateComponents([.weekday], from: date)
        let daysToSubtract = (components.weekday! - calendar.firstWeekday + 7) % 7
        return calendar.date(byAdding: .day, value: -daysToSubtract, to: date)!
    }
    
    func getWeekDays(startDate: Date) -> [Date] {
        return (0...6).compactMap { dayOffset in
            calendar.date(byAdding: .day, value: dayOffset, to: startDate)
        }
    }
    
    func selectDate(date: Date) {
        selectedDate = date
    }
    
    func showPreviousWeek() {
        guard let selectedWeek = self.selectedWeek else {
            return
        }
        if let newWeekStart = calendar.date(byAdding: .weekOfYear, value: -1, to: selectedWeek.weekStart) {
            self.selectedWeek = WeekData(weekStart: newWeekStart, days: getWeekDays(startDate: newWeekStart))
        }
    }
    
    func showNextWeek() {
        guard let selectedWeek = self.selectedWeek else {
            return
        }
        if let newWeekStart = calendar.date(byAdding: .weekOfYear, value: 1, to: selectedWeek.weekStart) {
            self.selectedWeek = WeekData(weekStart: newWeekStart, days: getWeekDays(startDate: newWeekStart))
        }
    }
}

struct WeekData {
    let weekStart: Date
    let days: [Date]
}
