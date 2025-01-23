import Foundation
import Amplify

extension Date {
    /// Returns the start of the day in UTC.
    func startOfDayUTC() -> Date {
        return Calendar.current.startOfDay(for: self)
    }
    
    func formatted(as format: String) -> String {
        let formatter = DateFormatter()
        formatter.dateFormat =  format
        return formatter.string(from: self)
    }

    var formattedAsHMM: String {
        let formatter = DateFormatter()
        formatter.dateFormat =  "h:mm a"
        return formatter.string(from: self)
    }


    func formattedAsMMMYYYY() -> String {
        let dateFormatter = DateFormatter()
        dateFormatter.dateFormat = "MMM, yyyy"

        return dateFormatter.string(from: self)
    }
    
    func formattedAsDDMMYYYY() -> String {
        let dateFormatter = DateFormatter()
        dateFormatter.dateFormat = "dd-MM-YYYY"
        return dateFormatter.string(from: self)
    }
    
    var formattedAsYYYYMMDD: String {
        let formatter = DateFormatter()
        formatter.dateFormat = "yyyy-MM-dd"
        return formatter.string(from: self)
    }
    
    func formattedAsYYYYMM() -> String {
        let dateFormatter = DateFormatter()
        dateFormatter.dateFormat = "yyyy-MM"

        return dateFormatter.string(from: self)
    }

}

extension Temporal.Date {
    var formattedAsDDMMM: String {
        let formatter = DateFormatter()
        formatter.dateFormat = "dd MMM"
        return formatter.string(from: self.foundationDate)
    }

    var formattedAsMMMYYYY: String {
        let formatter = DateFormatter()
        formatter.dateFormat = "MMM yyyy"
        return formatter.string(from: self.foundationDate)
    }

    var formattedAsDDMMYYYY: String {
        let formatter = DateFormatter()
        formatter.dateFormat = "dd-MM-YYYY"
        return formatter.string(from: self.foundationDate)
    }
    
    private var foundationDate: Date {
        let isoDateFormatter = ISO8601DateFormatter()
        isoDateFormatter.formatOptions = [.withFullDate]
        return isoDateFormatter.date(from: self.iso8601String) ?? Date()
    }
}

extension Temporal.DateTime {
    var iso8601Date: Date {
        let formatter = ISO8601DateFormatter()
        return formatter.date(from: self.iso8601String) ?? Date()
    }
    var formattedAsDateAndTime: String {
        let formatter = DateFormatter()
        formatter.dateFormat = "E, MMM d • h:mm a"
        return formatter.string(from: self.foundationDate)
    }
    var formattedAsYYYY: String {
        let formatter = DateFormatter()
        formatter.dateFormat = "yyyy"
        return formatter.string(from: self.foundationDate)
    }
    
    var formattedAsMMMDDYYYY: String {
        let formatter = DateFormatter()
        formatter.dateFormat = "MMM dd, yyyy"
        return formatter.string(from: self.foundationDate)
    }
}

extension DateFormatter {
    static let shortDateFormatter: DateFormatter = {
        let formatter = DateFormatter()
        formatter.dateStyle = .medium
        return formatter
    }()
}

