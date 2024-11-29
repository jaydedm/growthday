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
    
    static func mediaTimeCommittment(from seconds: Double) -> String {
        let roundedSeconds = max(0, Int(seconds))
        let minutes = roundedSeconds / 60
        let hours = minutes / 60
        
        if hours >= 1 {
            return "\(hours) hour" + (hours > 1 ? "s" : "")
        } else {
            return "\(max(1, minutes)) min"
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

    static func howLongUntil(_ remainingTime: TimeInterval) -> String {
        var timeLeftString = ""

        if remainingTime > 86400 * 30 {
            let months = Int(ceil(remainingTime / 86400 / 30))
            timeLeftString = "\(months) month" + (months > 1 ? "s" : "")
        } else if remainingTime > 86400 * 7 {
            let weeks = Int(ceil(remainingTime / 86400 / 7))
            timeLeftString = "\(weeks) week" + (weeks > 1 ? "s" : "")
        } else if remainingTime > 86400 {
            let days = Int(ceil(remainingTime / 86400))
            timeLeftString = "\(days) day" + (days > 1 ? "s" : "")
        } else {
            let hours = Int(remainingTime) / 3600
            let minutes = (Int(remainingTime) % 3600) / 60
            let seconds = Int(remainingTime) % 60
            if remainingTime <= 3600 {
                // Show seconds if less than 1 hour left
                if hours == 0{
                    timeLeftString = String(format: "%02d:%02d", minutes, seconds)
                }else{
                    timeLeftString = String(format: "%02d:%02d:%02d", hours, minutes, seconds)
                }
            } else {
                timeLeftString = String(format: "%02dh : %02dm", hours, minutes)
            }
        }
        return timeLeftString
    }

    static func roundedWithAbbreviations(_ value: Int) -> String {
        if value <= 0 {
            return "0"
        }
        
        let number = Double(value)
        let thousand = number / 1000
        let million = number / 1000000
        if million >= 1.0 {
            return "\(round(million*10)/10)M"
        }
        else if thousand >= 1.0 {
            return "\(round(thousand*10)/10)k"
        }
        else {
            return "\(value)"
        }
    }
}
