import Foundation
import SwiftUI
import AVFoundation
import Amplify

struct Meetup: Searchable, Identifiable, Equatable {
    var id: String { slugId }
    var title: String
    var description: String?
    var slugId: String
    var startTime: Temporal.DateTime?
    var images: [EntityImage?]?
    var duration: Int?
    var authorPublicProfileId: String?
    var assets: Items<Asset>?
    var visibility: EntityVisibility
    var entityType: EntityType
    var rootSlugId: String?
    var entityLiveState: EntityLiveState?

    var shareUrl: String? {
        "https://app.growthday.com/meetups/\(slugId)"
    }

    init(from entity: EntityWithoutChildren) {
        self.rootSlugId = entity.rootSlugId
        self.title = entity.title
        self.description = entity.description
        self.slugId = entity.slugId
        self.startTime = entity.startTime
        self.assets = entity.assets
        self.visibility = entity.visibility
        self.entityType = entity.entityType
        self.images = entity.images
    }

    static func == (lhs: Meetup, rhs: Meetup) -> Bool {
        return lhs.slugId == rhs.slugId
    }

    func action(context: SearchContext) async {}
}


extension Meetup{
    var meetupFormattedTime: String {
        guard let startTime = self.startTime else {
            return ""
        }
        let startDate = startTime.foundationDate
        var endDate: Date? = nil
        if let duration = self.duration {
            endDate = Calendar.current.date(byAdding: .minute, value: duration, to: startDate)
        }
        let startTimeString = startTime.formattedAsDateAndTime

        if let endDate = endDate {

            let endTimeString = endDate.formattedAsHMM

            return "\(startTimeString) - \(endTimeString)"
        } else {
            return startTimeString
        }
    }
}


extension Meetup {
    
    var dateTextColor: Color  {
        if self.entityLiveState == .live {
            return .red
        }
        if let startTime = self.startTime {
            if Calendar.current.isToday(startTime) {
                return .neutral900
            }
        }
        return .textSecondary
    }
}
