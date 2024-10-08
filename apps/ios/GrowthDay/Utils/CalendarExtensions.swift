import Foundation
import Amplify

extension Calendar {
    func isDateAfterToday(_ date: Date) -> Bool {
        let today = self.startOfDay(for: Date())
        let comparisonDate = self.startOfDay(for: date)
        return comparisonDate > today
    }

    func isToday(_ dateTime: Temporal.DateTime) -> Bool {
        let date = dateTime.foundationDate
        return self.isDateInToday(date)
    }
    
    static func isDaytime() -> Bool {
        let now = Date()
        let calendar = Calendar.current
        let currentHour = calendar.component(.hour, from: now)
        let eveningHour = 18
        
        return currentHour < eveningHour
    }
}

