import Foundation
import SwiftUI
import PopupView

struct AuthenticatedStack: View {
    @State var selectedTab = 0
    @State var player = MediaPlayerModel()
    @State var growthCoinSnackbar = GrowthCoinSnackbar()
    @State var isFeedbackModalPresented: Bool = false
    @AppStorage("isShakeToFeedbackEnabled") private var isShakeToFeedbackEnabled: Bool = false
    @State private var userProfileViewModel = UserProfileViewModel()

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
                        }.tag(0)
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
        .sheet(isPresented: $isFeedbackModalPresented) {
            FeedbackTabs(isFeedbackModalPresented: $isFeedbackModalPresented)
        }
        .onShake {
            if isShakeToFeedbackEnabled {
                isFeedbackModalPresented = true
            }
        }
        .environment(player)
        .environment(growthCoinSnackbar)
        .environment(userProfileViewModel)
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
    }
}

#Preview {
    AuthenticatedStack().environment(AuthSessionModel())
}
