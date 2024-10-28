import Foundation
import Amplify
import SwiftData

@Observable
class DashboardScreenModel {
    var dailyFire: DailyFire? = nil
    var featuredVideo: FeaturedVideo? = nil

    func fetchDailyFire() async {
        let response = await GrowthDayAPI.query(request: .getDailyFire())
        
        if let dailyFireResponse = response?.items.first {
            self.dailyFire = dailyFireResponse
        }
    }

    func fetchFeaturedVideo() async {
        let response = await GrowthDayAPI.query(request: .listEntitiesByEntityTypeAndPublishAt(entityType: EntityType.featuredVideo, nextToken: nil))

        if let featuredVideoResponse = response?.items.first {
            self.featuredVideo = FeaturedVideo(from: featuredVideoResponse)
        }
    }
}
