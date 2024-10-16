import Foundation
import SwiftUI
import AVFoundation
import Amplify

extension Meetup: Identifiable{
    public var id: String { slugId }

    static func == (lhs: Meetup, rhs: Meetup) -> Bool {
        return lhs.id == rhs.id
    }
    var shareUrl: String? {
        "https://app.growthday.com/meetups/\(slugId)"
    }

    var meetupFormattedTime: String {
        
        let startDate = self.startTime.foundationDate
        var endDate: Date? = nil
        endDate = Calendar.current.date(byAdding: .minute, value: Int(self.duration), to: startDate)
        
        let startTimeString = startTime.formattedAsDateAndTime
        
        if let endDate = endDate {
            
            let endTimeString = endDate.formattedAsHMM
            
            return "\(startTimeString) - \(endTimeString)"
        } else {
            return startTimeString
        }
    }
    
    var dateTextColor: Color  {
        if self.liveState == .live {
            return .red
        }
        if Calendar.current.isToday(self.startTime) {
            return .accent
        }
        
        return .textSecondary
    }
}


