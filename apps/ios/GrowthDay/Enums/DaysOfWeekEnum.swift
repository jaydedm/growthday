import Foundation

enum DaysOfWeekEnum: CaseIterable {
    case sunday, monday, tuesday, wednesday, thursday, friday, saturday
    
    var abbreviation: String {
        switch self {
        case .monday: return "M"
        case .tuesday: return "T"
        case .wednesday: return "W"
        case .thursday: return "T"
        case .friday: return "F"
        case .saturday: return "S"
        case .sunday: return "S"
        }
    }
} 