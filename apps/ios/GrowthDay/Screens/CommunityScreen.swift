import Foundation
import SwiftUI

struct CommunityScreen: View {
    @Binding var nestedTabRawValue: String
    @State var selectedTab: TabBarItem = TabBarItem(text: "Feed")
    @FocusState private var focusedField: MediaActionsTextInputs?
    
    let tabBarItems = [
        TabBarItem(text: "Feed"),
        TabBarItem(
            text: "Chat",
            requiredEntitlements: Entitlement.baseSubscription
        ),
        TabBarItem(text: "Meetups")
    ]
    
    var body: some View {
        VStack {
            if focusedField != .comments{
                TabBar(selectedTab: $selectedTab, tabBarItems: tabBarItems)
                    .tint(Color.blue)
            }
            TabView(selection: $selectedTab) {
                CommunityFeedList()
                    .tag(tabBarItems[0])
                CommunityChat(focusedField: $focusedField)
                    .tag(tabBarItems[1])
                MeetupList()
                    .tag(tabBarItems[2])
            }
            .tabViewStyle(.page(indexDisplayMode: .never))
            .onChange(of: selectedTab) {
                dismissKeyboard()
            }
            .onAppear {
                DispatchQueue.main.asyncAfter(deadline: .now() + 0.5) {
                    if nestedTabRawValue == "Feed"{
                        selectedTab = TabBarItem(text: "Feed")
                        nestedTabRawValue = ""
                    } else if  nestedTabRawValue == "Chat" {
                        selectedTab = TabBarItem(text: "Chat")
                        nestedTabRawValue = ""
                    } else if  nestedTabRawValue == "Meetups" {
                        selectedTab = TabBarItem(text: "Meetups")
                        nestedTabRawValue = ""
                    }
                }
            }
            Spacer()
        }
        .presentationDragIndicator(.visible)
        .track("Community")
    }
}

struct CommunityScreenPreview: PreviewProvider {
    static var previews: some View {
        NavigationStack {
            CommunityScreen(nestedTabRawValue: .constant("Feed"))
        }
    }
}
