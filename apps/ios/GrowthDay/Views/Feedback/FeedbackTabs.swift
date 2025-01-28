import Foundation
import SwiftUI

struct FeedbackTabs: View {
    @State var selectedTab: TabBarItem = TabBarItem(text: "Get Support")
    @Binding var isFeedbackModalPresented: Bool

    init(isFeedbackModalPresented: Binding<Bool>? = nil) {
        _isFeedbackModalPresented = isFeedbackModalPresented ?? .constant(false)
    }

    let tabBarItems = [
        TabBarItem(text: "Get Support"),
        TabBarItem(text: "Feedback"),
        TabBarItem(text: "Report issue")
    ]

    var body: some View {
        VStack {
            TabBar(selectedTab: $selectedTab, tabBarItems: tabBarItems)
                .tint(Color.blue)
            TabView(selection: $selectedTab) {
                SupportTabView()
                    .tag(tabBarItems[0])
                FeedbackTabView()
                    .tag(tabBarItems[1])
                ReportIssueTabView()
                    .tag(tabBarItems[2])
            }
            .tabViewStyle(.page(indexDisplayMode: .never))
            .onChange(of: selectedTab) { _ in
                dismissKeyboard()
            }
            Spacer()
        }
        .presentationDragIndicator(.visible)
        .padding(.top, isFeedbackModalPresented ? 16 : 0 )
    }
}

struct FeedbackTabsPreview: PreviewProvider {
    static var previews: some View {
        @State var isFeedbackModalPresented: Bool = true
        NavigationStack {
            FeedbackTabs(isFeedbackModalPresented: $isFeedbackModalPresented)
        }
    }
}
