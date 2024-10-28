import Foundation
import Amplify
import SwiftData

@Observable
class DashboardScreenModel {
    var dailyFire: DailyFire? = nil
    var featuredVideo: FeaturedVideo? = nil

    @MainActor
    func fetchDailyFire(_ dashboardCards: [DashboardCardItemModel]) {
        Task {
            if let dfCard = dashboardCards.first(where: { $0.order == 1 }),
               let response = await GrowthDayAPI.query(request: .getDailyFire(id: dfCard.entityId ?? ""))
            {
                self.dailyFire = response
            }
        }
    }

    func fetchFeaturedVideo() async {
        let response = await GrowthDayAPI.query(request: .listEntitiesByEntityTypeAndPublishAt(entityType: EntityType.featuredVideo, nextToken: nil))

        if let featuredVideoResponse = response?.items.first {
            self.featuredVideo = FeaturedVideo(from: featuredVideoResponse)
        }
    }
}
