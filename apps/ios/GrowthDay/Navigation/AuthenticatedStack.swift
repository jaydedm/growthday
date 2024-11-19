import Foundation
import SwiftUI
import PopupView
import RevenueCat
import RevenueCatUI

struct AuthenticatedStack: View {
    @State var selectedTab = 0
    @State var player = MediaPlayerModel()
    @State var growthCoinSnackbar = GrowthCoinSnackbar()
    @State var isFeedbackModalPresented: Bool = false
    @AppStorage("isShakeToFeedbackEnabled") private var isShakeToFeedbackEnabled: Bool = false
    @State private var userProfileViewModel = UserProfileViewModel()
    @State var subscriptionPlan = SubscriptionPlan()
    @State var publicProfileId: String = ""
    @Environment(AlertPopupModel.self) private var alertPopup
    @State var navigationPath = NavigationPath()
    @State var growthLoop: GrowthLoop = GrowthLoop()
    @State var streaks: Streaks = Streaks()
    @Environment(\.colorScheme) var colorScheme
    @Environment(\.modelContext) private var modelContext


    var body: some View {
        ZStack(alignment: .bottom) {
            
            MediaPlayerView()
                .onFirstAppear {
                    player.onAppear(modelContext)
                }
                .zIndex(100)

            TabView(selection: tabSelection()) {
                Group {
                    HomeStack(navigationPath: $navigationPath)
                        .tabItem {
                            Label("Home", systemImage: "house.fill")
                                .accessibilityIdentifier(Identifiers.MainTabNavigator.home)
                        }
                        .tag(0)
                    LearnStack(navigationPath: $navigationPath)
                        .tabItem {
                            Label("Learn", systemImage: "play.circle")
                                .accessibilityIdentifier(Identifiers.MainTabNavigator.learn)
                        }.tag(1)
                    JournalStack()
                        .tabItem {
                            Label("Journal", systemImage: "book.closed")
                                .accessibilityIdentifier(Identifiers.MainTabNavigator.search)
                        }.tag(2)
                    CommunityStack(navigationPath: $navigationPath)
                        .tabItem {
                            Label("Community", systemImage: "person.3")
                                .accessibilityIdentifier(Identifiers.MainTabNavigator.community)
                        }.tag(3)
                    YouStack(navigationPath: $navigationPath)
                        .padding(.bottom, player.mode == .minimized ? 72 : 0)
                        .tabItem {
                            Label("You", systemImage: "person.circle")
                                .accessibilityIdentifier(Identifiers.MainTabNavigator.you)
                        }.tag(4)
                }
                .toolbarBackground(colorScheme == .dark ? Color.black : Color.white, for: .tabBar)
                .toolbarBackground(.visible, for: .tabBar)
            }
            .accentColor(.accent)
        }
        .environment(player)
        .environment(growthCoinSnackbar)
        .environment(userProfileViewModel)
        .environment(subscriptionPlan)
        .environment(growthLoop)
        .environment(streaks)
        .task {
            await userProfileViewModel.get()
            await subscriptionPlan.get()
            await subscriptionPlan.listen()
        }
        .onFirstAppear {
            streaks.onAppear()
        }
        .paywall()
        .onChange(of: player.errorMessage){
            if !player.errorMessage.isEmpty{
                alertPopup.message = player.errorMessage
                alertPopup.isError = true
                player.errorMessage = ""
            }
        }
        .sensoryFeedback(.success, trigger: isFeedbackModalPresented)
        .sheet(isPresented: $isFeedbackModalPresented) {
            FeedbackTabs(isFeedbackModalPresented: $isFeedbackModalPresented)
                .environment(growthCoinSnackbar)
        }
        .sheet(isPresented:  Binding(
            get: { publicProfileId != "" },
            set: { _ in
                publicProfileId = ""
            }
        )) {
            UserPublicProfileView(userId: $publicProfileId)
                .presentationDragIndicator(.visible)
        }
        .onShake {
            if isShakeToFeedbackEnabled {
                isFeedbackModalPresented = true
            }
        }
        .popup(isPresented:  Binding(
            get: { growthCoinSnackbar.transaction != nil },
            set: { _ in
                growthCoinSnackbar.title = nil
                growthCoinSnackbar.transaction = nil
            }
        )) {
            GrowthCoinSnackbarView(title: growthCoinSnackbar.title, coinCount: growthCoinSnackbar.transaction?.coinsAdded)
        } customize: {
            $0.autohideIn(5)
                .type(.floater(verticalPadding: 0, useSafeAreaInset: true))
                .position(.top)
        }
        .onOpenURL { incomingURL in
            // Adding temporary code to check other user's public profile using deeplink growthday-elrond://profile/{user_id}
            if let userID = incomingURL.host == "profile" ? incomingURL.pathComponents.dropFirst().first : nil {
                publicProfileId = userID
            }
        }
    }

    private func tabSelection() -> Binding<Int> {
        Binding {
            self.selectedTab
        } set: { tappedTab in
            // User tapped on the currently active tab icon, clear the navigation paths if needed
            if tappedTab == self.selectedTab {
                navigationPath.removeLast(navigationPath.count)
            }else{
                // Set the current tab to the user selected tab
                self.selectedTab = tappedTab
                navigationPath.removeLast(navigationPath.count)
            }
           
        }
    }

}

#Preview {
    AuthenticatedStack().environment(AuthSessionModel())
}
