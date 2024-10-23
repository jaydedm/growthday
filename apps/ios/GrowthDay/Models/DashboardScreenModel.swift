import Foundation
import Amplify
import SwiftData

@Observable
class DashboardScreenModel {
    var dailyFire: DailyFire?
    var featuredVideo: FeaturedVideo?
    
    init() {
        Task {
            let response = await GrowthDayAPI.query(request: .getDailyFire())
            
            if let dailyFireResponse = response?.items.first {
                dailyFire = dailyFireResponse
            }
        }
        Task {
            let response = await GrowthDayAPI.query(request: .listEntitiesByEntityTypeAndPublishAt(entityType: EntityType.featuredVideo, nextToken: nil))
            
            if let featuredVideoResponse = response?.items.first {
                featuredVideo = FeaturedVideo(from: featuredVideoResponse)
            }
        }
    }
}
