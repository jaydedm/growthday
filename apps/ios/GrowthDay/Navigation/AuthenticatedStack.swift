import Foundation
import SwiftUI
import PopupView
import RevenueCat
import RevenueCatUI

struct AuthenticatedStack: View {
    @State var mainTabNavigator = MainTabNavigator()
    @Environment(MediaPlayerModel.self) private var player
    @State var growthCoinSnackbar = GrowthCoinSnackbar()
    @State var isFeedbackModalPresented: Bool = false
    @AppStorage("isShakeToFeedbackEnabled") private var isShakeToFeedbackEnabled: Bool = false
    @State var subscriptionPlan = SubscriptionPlan()
    @State var publicProfileId: String = ""
    @Environment(AlertPopupModel.self) private var alertPopup
    @State var navigationPath = NavigationPath()
    @State var growthLoop: GrowthLoop = GrowthLoop()
    @State var streaks: Streaks = Streaks()
    @Environment(\.colorScheme) var colorScheme
    @State var deepLinkManager: DeepLinkManager = .init()
    @State var nestedTabRawValue: String = ""
    @Environment(\.modelContext) private var modelContext

    var body: some View {
        ZStack(alignment: .bottom) {

            MediaPlayerView()
                .onFirstAppear {
                    player.onAppear(modelContext)
                }
                .zIndex(100)

            TabView(selection: tabSelection()) {
                HomeStack(navigationPath: $navigationPath)
                    .tabItem {
                        Label("Home", systemImage: "house.fill")
                            .accessibilityIdentifier(Identifiers.MainTabNavigator.home)
                    }
                    .tag(AuthenticatedStackTab.home)

                LearnStack(navigationPath: $navigationPath)
                    .tabItem {
                        Label("Learn", systemImage: "play.circle")
                            .accessibilityIdentifier(Identifiers.MainTabNavigator.learn)
                    }
                    .tag(AuthenticatedStackTab.learn)

                JournalStack()
                    .tabItem {
                        Label("Journal", systemImage: "book.closed")
                            .accessibilityIdentifier(Identifiers.MainTabNavigator.search)
                    }
                    .tag(AuthenticatedStackTab.journal)

                CommunityStack(navigationPath: $navigationPath, nestedTabRawValue: $nestedTabRawValue)
                    .tabItem {
                        Label("Community", systemImage: "person.3")
                            .accessibilityIdentifier(Identifiers.MainTabNavigator.community)
                    }
                    .tag(AuthenticatedStackTab.community)

                YouStack(navigationPath: $navigationPath)
                    .padding(.bottom, player.mode == .minimized ? 72 : 0)
                    .tabItem {
                        Label("You", systemImage: "person.circle")
                            .accessibilityIdentifier(Identifiers.MainTabNavigator.you)
                    }
                    .tag(AuthenticatedStackTab.you)
            }
            .accentColor(.accent)
            .toolbarBackground(colorScheme == .dark ? Color.black : Color.white, for: .tabBar)
            .toolbarBackground(.visible, for: .tabBar)
            .onAppear {
                UITabBar.appearance().backgroundColor = colorScheme == .dark ? UIColor.black : UIColor.white
            }
        }
        .environment(growthCoinSnackbar)
        .environment(subscriptionPlan)
        .environment(growthLoop)
        .environment(streaks)
        .environment(mainTabNavigator)
        .task { await initializeData() }
        .onFirstAppear { streaks.onAppear() }
        .paywall(fetchPolicy: .fetchCurrent)
        .onChange(of: player.errorMessage, perform: handlePlayerError)
        .sensoryFeedback(.success, trigger: isFeedbackModalPresented)
        .sheet(isPresented: isFeedbackModalPresentedBinding) {
            FeedbackTabs(isFeedbackModalPresented: $isFeedbackModalPresented)
                .environment(growthCoinSnackbar)
        }
        .sheet(isPresented: isPublicProfilePresentedBinding) {
            UserPublicProfileView(publicProfileId: publicProfileId)
                .presentationDragIndicator(.visible)
        }
        .onShake {
            if isShakeToFeedbackEnabled {
                isFeedbackModalPresented = true
            }
        }
        .popup(isPresented: isGrowthCoinSnackbarPresentedBinding) {
            GrowthCoinSnackbarView(title: growthCoinSnackbar.title, coinCount: growthCoinSnackbar.transaction?.coinsAdded)
        } customize: {
            $0.autohideIn(5)
                .type(.floater(verticalPadding: 0, useSafeAreaInset: true))
                .position(.top)
        }
        .onAppear {
            if let url = BranchService.url {
                let sessionParams = BranchService.shared.getLatestReferringParams()
                if let sessionParams = sessionParams as? [String: Any] {
                    processDeepLink(sessionParams)
                    return
                }
                handleDeeplink(url)
            }
        }
        .onReceive(Notification.deepLinkData.publisher()) { output in
            guard let params = output.object as? [String: Any] else { return }
            processDeepLink(params)
        }
        .environment(\.openURL, OpenURLAction { url in
            handleDeeplink(url)
            return .handled
        })

    }
    
    func processDeepLink(_ params: [String: Any]) {
        // Define an array of possible deep link keys in priority order
        let deepLinkKeys = ["$ios_deeplink_path", "$deeplink_path"]
        
        for key in deepLinkKeys {
            if let path = params[key] as? String {
                let formattedPath = path.hasPrefix("/") ? path : "/\(path)"
                if let validURL = URL(string: "\(ShareUrls.webAppUrl)\(formattedPath)") {
                    handleDeeplink(validURL)
                    return
                }
            }
        }
        
        // Handle $canonical_url
        if let canonicalUrl = params["$canonical_url"] as? String,
           let validURL = URL(string: canonicalUrl) {
            handleDeeplink(validURL)
            return
        }
        
        // Handle +non_branch_link
        if let nonBranchLink = params["+non_branch_link"] as? String,
           let validURL = URL(string: nonBranchLink) {
            handleDeeplink(validURL)
        }
    }
    
    private func tabSelection() -> Binding<AuthenticatedStackTab> {
          Binding {
              self.mainTabNavigator.selectedTab
          } set: { tappedTab in
              // User tapped on the currently active tab icon, clear the navigation paths if needed
              if tappedTab == self.mainTabNavigator.selectedTab {
                  navigationPath.removeLast(navigationPath.count)
              } else {
                  // Set the current tab to the user selected tab
                  self.mainTabNavigator.selectedTab = tappedTab
                  navigationPath.removeLast(navigationPath.count)
              }

          }
      }

    private var isFeedbackModalPresentedBinding: Binding<Bool> {
        Binding(
            get: { isFeedbackModalPresented },
            set: { isFeedbackModalPresented = $0 }
        )
    }

    private var isPublicProfilePresentedBinding: Binding<Bool> {
        Binding(
            get: { publicProfileId != "" },
            set: { _ in publicProfileId = "" }
        )
    }

    private var isGrowthCoinSnackbarPresentedBinding: Binding<Bool> {
        Binding(
            get: { growthCoinSnackbar.transaction != nil },
            set: { _ in
                growthCoinSnackbar.title = nil
                growthCoinSnackbar.transaction = nil
            }
        )
    }

    private func initializeData() async {
        await subscriptionPlan.get()
        await subscriptionPlan.listen()
    }

    private func handlePlayerError(_ errorMessage: String) {
        guard !errorMessage.isEmpty else { return }
        alertPopup.message = errorMessage
        alertPopup.isError = true
        player.errorMessage = ""
    }

    private func handleDeeplink(_ newValue: URL?) {
        guard let url = newValue else { return }

        Task {
            let handled = await deepLinkManager.handleDeepLink(
                deepLink: url.absoluteString.lowercased(),
                navigationPath: $navigationPath,
                selectedTab: $mainTabNavigator.selectedTab,
                nestedTabRawValue: $nestedTabRawValue,
                player: player,
                publicProfileId: $publicProfileId
            )
            BranchService.url = nil

            if !handled {
                if UIApplication.shared.canOpenURL(url) {
                    UIApplication.shared.open(url, options: [:], completionHandler: nil)
                } else {
                    print("Invalid or unsupported URL")
                }
            }
        }
    }
}

@Observable
class MainTabNavigator {
    var selectedTab: AuthenticatedStackTab = .home
}

enum AuthenticatedStackTab: Hashable {
    case home
    case learn
    case journal
    case community
    case you
}

#Preview {
    AuthenticatedStack(deepLinkManager: .init())
        .environment(AuthSessionModel())
}
