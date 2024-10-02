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
}

