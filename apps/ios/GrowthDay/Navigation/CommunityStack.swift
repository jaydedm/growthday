import SwiftUI

struct CommunityStack: View {
  @Binding var navigationPath: NavigationPath
  
  var body: some View {
    NavigationStack(path: $navigationPath) {
      CommunityScreen()
        .navigationDestination(for: CommunityStackNavigationPath.self) { destination in
            switch destination {
                case .meetupDetail(let meetupId):
                    MeetupScreen(meetupId: meetupId)
                        .toolbar(.hidden, for: .tabBar)
            }
        }
    }
  }
}
enum CommunityStackNavigationPath: Hashable {
    case meetupDetail(meetupId: String)
    var rawValue: String {
        switch self {
        case .meetupDetail:
            return "meetupDetail"
        }
    }
}

struct CommunityStackDeepLinkManager: DeepLinkFeatureManager {
    func handle(deepLink: String, navigationPath: Binding<NavigationPath>, selectedTab: Binding<AuthenticatedStackTab>, player: MediaPlayerModel?) async -> Bool {
                
        if let params = Router.match(url: deepLink, patterns: ["/group/:meetupId", "/meetup/:meetupId"]),
           let meetupId = params["meetupId"] {
            navigationPath.wrappedValue.append(CommunityStackNavigationPath.meetupDetail(meetupId: meetupId))
            selectedTab.wrappedValue = .community
            return true
        }
        
        if Router.match(url: deepLink, patterns: ["/community", "/community/*"]) != nil {
            selectedTab.wrappedValue = .community
            return true
        }
        
        return false
    }
}

struct CommunityStack_Previews: PreviewProvider {
  static var navigationPath = NavigationPath()
  
  static var previews: some View {
    CommunityStack(navigationPath: .constant(navigationPath))
  }
}

