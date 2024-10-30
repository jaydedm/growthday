import Foundation
import SwiftUI

struct CommunityScreen: View {
  @State var selectedTab: TabBarItem = TabBarItem(text: "Feed")
  
  let tabBarItems = [
    TabBarItem(text: "Feed"),
    TabBarItem(text: "Chat"),
    TabBarItem(text: "Meetups")
  ]
  
  var body: some View {
    VStack {
      TabBar(selectedTab: $selectedTab, tabBarItems: tabBarItems)
        .tint(Color.blue)
      TabView(selection: $selectedTab) {
        WebView(urlString: "https://community.growthday.com/c/discussion?iframe=true")
          .tag(tabBarItems[0])
          WebView(urlString: "https://community.growthday.com/c/discussion?iframe=true")
          .tag(tabBarItems[1])
        MeetupList()
          .tag(tabBarItems[2])
      }
      .onAppear {
            UIScrollView.appearance().isScrollEnabled = false
      }
      .onDisappear{
          UIScrollView.appearance().isScrollEnabled = true
      }
      .tabViewStyle(.page(indexDisplayMode: .never))
      .onChange(of: selectedTab){ _ in
        dismissKeyboard()
      }
      Spacer()
    }
    .presentationDragIndicator(.visible)
  }
  
  
}

struct CommunityScreenPreview: PreviewProvider {
  static var previews: some View {
    NavigationStack {
      CommunityScreen()
    }
  }
}
