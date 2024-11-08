import Foundation
import Amplify
import SwiftData

@Observable
class DashboardScreenModel {
    var dailyFire: DailyFire? = nil
    var featuredVideo: FeaturedVideo? = nil

    @MainActor
    func fetchDashboardMedia(_ dashboardCards: [DashboardCardItemModel]) {
        Task {
            if let dailyFireCard = dashboardCards.first(where: { $0.order == GrowthLoopStep.dailyFire.order }),
               let featuredVideoCard = dashboardCards.first(where: { $0.order == GrowthLoopStep.featuredVideo.order }),
               let response = await GrowthDayAPI.query(
                request: .getDashboardMedia(dailyFireId: dailyFireCard.entityId, featuredVideoId: featuredVideoCard.entityId)
               )
            {
                self.dailyFire = response.dailyFire
                self.featuredVideo = response.featuredVideo
            }
        }
    }
}
