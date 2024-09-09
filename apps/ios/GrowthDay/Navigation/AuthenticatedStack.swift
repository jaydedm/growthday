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

    var body: some View {
        ZStack(alignment: .bottom) {
            if (player.mode != .hidden) {
                MediaPlayerView()
                    .zIndex(100)
            }

            TabView(selection: $selectedTab) {
                Group {
                    HomeStack()
                        .tabItem {
                            Label("Home", systemImage: "house.fill")
                                .accessibilityIdentifier(Identifiers.MainTabNavigator.home)
                                
                        }
                        .tag(0)
                    LearnStack()
                        .tabItem {
                            Label("Learn", systemImage: "play.circle")
                                .accessibilityIdentifier(Identifiers.MainTabNavigator.learn)
                        }.tag(1)
                    JournalStack()
                        .tabItem {
                            Label("Journal", systemImage: "book.closed")
                                .accessibilityIdentifier(Identifiers.MainTabNavigator.search)
                        }.tag(2)
                    CommunityStack()
                        .tabItem {
                            Label("Community", systemImage: "person.3")
                                .accessibilityIdentifier(Identifiers.MainTabNavigator.community)
                        }.tag(3)
                    YouStack()
                        .padding(.bottom, player.mode == .minimized ? 72 : 0)
                        .tabItem {
                            Label("You", systemImage: "person.circle")
                                .accessibilityIdentifier(Identifiers.MainTabNavigator.you)
                        }.tag(4)
                }
                .toolbarBackground(.neutral50, for: .tabBar)
                .toolbarBackground(.visible, for: .tabBar)
            }
            .accentColor(.accent)
        }
        .environment(player)
        .environment(growthCoinSnackbar)
        .environment(userProfileViewModel)
        .environment(subscriptionPlan)
        .task { await subscriptionPlan.get() }
        .paywall()
        .onChange(of: player.errorMessage){
            if !player.errorMessage.isEmpty{
                alertPopup.message = player.errorMessage
                alertPopup.isError = true
                player.errorMessage = ""
            }
        }
        .sheet(isPresented: $isFeedbackModalPresented) {
            FeedbackTabs(isFeedbackModalPresented: $isFeedbackModalPresented)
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
}

#Preview {
    AuthenticatedStack().environment(AuthSessionModel())
}
