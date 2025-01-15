import SwiftUI

struct CommunityStack: View {
  @Binding var navigationPath: NavigationPath
  @Binding var nestedTabRawValue: String
  
  var body: some View {
    NavigationStack(path: $navigationPath) {
        CommunityScreen(nestedTabRawValue: $nestedTabRawValue)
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
    func handle(deepLink: String, navigationPath: Binding<NavigationPath>, selectedTab: Binding<AuthenticatedStackTab>, nestedTabRawValue: Binding<String>, player: MediaPlayerModel?) async -> Bool {
                
        if let params = Router.match(url: deepLink, patterns: ["/group/:meetupId", "/meetup/:meetupId", "/meetups/:meetupId"]),
           let meetupId = params["meetupId"] {
            navigationPath.wrappedValue.append(CommunityStackNavigationPath.meetupDetail(meetupId: meetupId))
            selectedTab.wrappedValue = .community
            return true
        }
        
        if Router.match(url: deepLink, patterns: ["/community/meetups"]) != nil {
            selectedTab.wrappedValue = .community
            nestedTabRawValue.wrappedValue = "Meetups"
            return true
        }
        
        if Router.match(url: deepLink, patterns: ["/community/chat"]) != nil {
            selectedTab.wrappedValue = .community
            nestedTabRawValue.wrappedValue = "Chat"
            return true
        }
        
        if Router.match(url: deepLink, patterns: ["/community/feed", "/community", "/community/*"]) != nil {
            selectedTab.wrappedValue = .community
            nestedTabRawValue.wrappedValue = "Feed"
            return true
        }
        
        return false
    }
}

struct CommunityStack_Previews: PreviewProvider {
  static var navigationPath = NavigationPath()
  
  static var previews: some View {
      CommunityStack(navigationPath: .constant(navigationPath), nestedTabRawValue: .constant("Feed"))
  }
}

