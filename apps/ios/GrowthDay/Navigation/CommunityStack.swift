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



struct CommunityStack_Previews: PreviewProvider {
  static var navigationPath = NavigationPath()
  
  static var previews: some View {
    CommunityStack(navigationPath: .constant(navigationPath))
  }
}

