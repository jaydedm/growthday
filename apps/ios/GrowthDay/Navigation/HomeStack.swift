import SwiftUI

struct HomeStack: View {
    @Binding var navigationPath: NavigationPath
    
    var body: some View {
        NavigationStack(path: $navigationPath) {
            DashboardScreen()
                .navigationDestination(for: HomeStackNavigationPath.self) { destination in
                    switch destination {
                    case .lifeScores:
                        LifeScoresScreen()
                    case .ai:
                        BrendonAIWebView()
                    }
                }
        }
    }
}

enum HomeStackNavigationPath: Hashable {
    case lifeScores
    case ai
}



struct HomeStackDeepLinkManager: DeepLinkFeatureManager {
    func handle(deepLink: String, navigationPath: Binding<NavigationPath>, selectedTab: Binding<AuthenticatedStackTab>, player: MediaPlayerModel?) async -> Bool {
        
        if Router.match(url: deepLink, patterns: ["/featured"]) != nil {
            selectedTab.wrappedValue = .HOME
            
            let response = await GrowthDayAPI.query(request: .listEntitiesByEntityTypeAndPublishAt(entityType: EntityType.featuredVideo, nextToken: nil))

            if let featuredVideoResponse = response?.items.first {
               let featuredVideo = FeaturedVideo(from: featuredVideoResponse)
                await featuredVideo.action(context: SearchContext(
                    player: player
                ))
            }
            return true
        }
        
        if Router.match(url: deepLink, patterns: ["/dailyfire"]) != nil {
            selectedTab.wrappedValue = .HOME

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
        if Router.match(url: deepLink, patterns: ["/ai/*", "/ai"]) != nil {
            selectedTab.wrappedValue = .HOME
            navigationPath.wrappedValue.append(HomeStackNavigationPath.ai)
            return true
        }
        
        return false
    }
}


struct HomeStack_Previews: PreviewProvider {
    static var navigationPath = NavigationPath()

    static var previews: some View {
        HomeStack(navigationPath: .constant(navigationPath))
            .environment(AuthSessionModel())
    }
}
