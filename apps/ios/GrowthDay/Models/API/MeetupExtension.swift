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
        if let hostReferralId = self.hostReferralId, !hostReferralId.isEmpty {
            return "\(ShareUrls.webAppUrl)/meetups/\(id)?via=\(hostReferralId)"
        } else {
            return "\(ShareUrls.webAppUrl)/meetups/\(id)"
        }
    }
    var meetupFormattedTime: String {
        
        let startDate = self.startTime.foundationDate
        let startTimeString = startTime.formattedAsDateAndTime
        
        // Calculate the end date and time
        guard let endDate = Calendar.current.date(byAdding: .minute, value: Int(duration), to: startDate) else {
            return startTimeString
        }
        
        if Calendar.current.isDate(startDate, inSameDayAs: endDate) {
            // Same day, return time only
            let endTimeString = endDate.formattedAsHMM
            return "\(startTimeString) - \(endTimeString)"
        } else {
            // Different days, include full date and time
            let endDateString = Temporal.DateTime(endDate).formattedAsDateAndTime
            return "\(startTimeString) - \(endDateString)"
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


