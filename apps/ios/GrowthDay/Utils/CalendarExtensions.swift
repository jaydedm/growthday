import Foundation

extension Calendar {
    func isDateAfterToday(_ date: Date) -> Bool {
        let today = self.startOfDay(for: Date())
        let comparisonDate = self.startOfDay(for: date)
        return comparisonDate > today
    }
}

