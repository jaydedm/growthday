import Foundation
import Amplify

extension Date {
    /// Returns the start of the day in UTC.
    func startOfDayUTC() -> Date {
        return Calendar.current.startOfDay(for: self)
    }
}

extension Temporal.DateTime {
    var iso8601Date: Date {
        let formatter = ISO8601DateFormatter()
        return formatter.date(from: self.iso8601String) ?? Date()
    }
}
