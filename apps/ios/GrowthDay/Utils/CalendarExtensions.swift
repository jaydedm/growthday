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
    
    static func dayPart() -> DayPart {
        let now = Date()
        let calendar = Calendar.current
        let currentHour = calendar.component(.hour, from: now)
        
        switch currentHour {
        case 0..<12:
            return .morning
        case 12..<17:
            return .afternoon
        default:
            return .evening
        }
    }
    
    enum DayPart: String {
        case morning
        case afternoon
        case evening
    }
}

