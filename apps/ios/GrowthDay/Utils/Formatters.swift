import Foundation
import Amplify

struct Formatters {
    
    /// Useful for displaying how long it's been since a DateTime happened.  i.e. "24 minutes ago"
    static func howLongAgo(_ createdAt: Temporal.DateTime) -> String {
        let timeInterval = fabs(createdAt.foundationDate.timeIntervalSinceNow)
        
        switch timeInterval {
        case 0..<60:
            return "Just now"
        case 60..<3600:
            let minutes = Int(floor(timeInterval / 60))
            return "\(minutes) minute\(minutes > 1 ? "s" : "") ago"
        case 3600..<86400:
            let hours = Int(floor(timeInterval / 3600))
            return "\(hours) hour\(hours > 1 ? "s" : "") ago"
        case 86400..<604800:
            let days = Int(floor(timeInterval / 86400))
            return "\(days) day\(days > 1 ? "s" : "") ago"
        default:
            let weeks = Int(floor(timeInterval / 604800))
            return "\(weeks) week\(weeks > 1 ? "s" : "") ago"
        }
    }
    
    /// Converts Double to format used in payer UIs. i.e `24:36`
    static func toPlaybackTime(seconds: Double) -> String {
        if (seconds.isNaN || seconds.isInfinite) { return "00:00" }
        let hours = floor(seconds / 3600)
        let minutes = floor(seconds / 60).truncatingRemainder(dividingBy: 60)
        let _seconds = seconds.truncatingRemainder(dividingBy: 60)
        
        if (hours > 0) {
            return String(format: "%02d:%02d:%02d", Int(hours), Int(minutes), Int(_seconds))
        }
        
        return String(format: "%02d:%02d", Int(minutes), Int(_seconds))
    }
}
