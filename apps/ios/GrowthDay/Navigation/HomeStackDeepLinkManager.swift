import SwiftUI

struct HomeStackDeepLinkManager: DeepLinkFeatureManager {
    func handle(deepLink: String, navigationPath: Binding<NavigationPath>, selectedTab: Binding<AuthenticatedStackTab>, nestedTabRawValue: Binding<String>, player: MediaPlayerModel?) async -> Bool {
        
        if Router.match(url: deepLink, patterns: ["/ai/brendon"]) != nil {
            selectedTab.wrappedValue = .home
            navigationPath.wrappedValue.append(HomeStackNavigationPath.ai)
            return true
        }
        
        
        if Router.match(url: deepLink, patterns: ["/dailyfire", "/daily-fire" ]) != nil {
            selectedTab.wrappedValue = .home

            if let dashboardCard = await GrowthDayAPI.query(request: .getDashboardCard()),
               let dailyFireCard = dashboardCard.children?.elements
                   .compactMap(DashboardCardItemModel.init)
                   .first(where: { $0.order == GrowthLoopStep.dailyFire.order }),
               let id = dailyFireCard.entityId,
               let dailyFire = await GrowthDayAPI.query(request: .getDailyFire(id: id)) {
                
                await dailyFire.action(context: SearchContext(player: player))
            }
            return true
        }
        
        if Router.match(url: deepLink, patterns: ["/featured" , "/featured-video"]) != nil {
            selectedTab.wrappedValue = .home
            
            let response = await GrowthDayAPI.query(request: .listEntitiesByEntityTypeAndPublishAt(entityType: EntityType.featuredVideo, nextToken: nil))
            
            if let featuredVideoResponse = response?.items.first {
                let featuredVideo = FeaturedVideo(from: featuredVideoResponse)
                await featuredVideo.action(context: SearchContext(
                    player: player
                ))
            }
            return true
        }
        
        if Router.match(url: deepLink, patterns: ["/life-scores",  "/life-scores/*"]) != nil {
            selectedTab.wrappedValue = .home
            navigationPath.wrappedValue.append(HomeStackNavigationPath.lifeScores)
                   return true
        }
        
        return false
    }
}
