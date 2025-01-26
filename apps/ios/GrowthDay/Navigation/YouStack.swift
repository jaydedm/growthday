import SwiftUI
import Amplify

struct YouStack: View {
    @Environment(AuthSessionModel.self) private var authSession
    let appVersion = Bundle.main.infoDictionary?["CFBundleShortVersionString"] as? String
    let buildNumber = Bundle.main.infoDictionary?["CFBundleVersion"] as? String ?? ""
    @Environment(UserProfileViewModel.self) var userProfileViewModel
    @Environment(\.modelContext) private var modelContext
    

    @Binding var navigationPath: NavigationPath

    var body: some View {
        NavigationStack(path: $navigationPath) {
            List {
                VStack {
                    if let userProfile = userProfileViewModel.userProfile {
                        VStack {
                            AvatarView(
                                name: userProfile.displayName ?? "",
                                imageInput: userProfile.profileImage.map {
                                    ImageInput(height: $0.height, width: $0.width, URL: $0.url ?? "")
                                },
                                size: 71
                            )
                            Text(userProfile.displayName ?? "")
                                .font(.title2)
                                .fontWeight(.medium)
                        }
                    }

                }
                .frame(maxWidth: .infinity, minHeight: 120)
                .padding(.top, 20)
                .listRowSeparator(.hidden)
                .listRowInsets(.init(top: 0, leading: 0, bottom: 0, trailing: 0))
                .padding(.bottom, 20)
                .background(Color(.systemGray6))

                Section {
                    MenuItem(iconName: "my_profile", title: "My Profile", destination: .userProfile)
                    MenuItem(iconName: "notes", title: "Notes", destination: .searchNotes)
                    MenuItem(iconName: "checklist", title: "Checklist", destination: .checklist)
                    MenuItem(iconName: "lifescore", title: "Life Scores", destination: .lifeScores)
//                    MenuItem(iconName: "give_gift", title: "Give a Gift", destination: .giveAGift)
                    MenuItem(iconName: "referral_program", title: "Ambassador Program", destination: .referral)
                }
                .listRowInsets(.init(top: 0, leading: 0, bottom: 0, trailing: 24))

                Section(header: SectionHeader(title: "Account")) {
                    MenuItem(iconName: "billing_membership", title: "Billing & Membership", destination: .billingAndMembership)
                        .listRowSeparator(.hidden, edges: .top)
                    MenuItem(iconName: "settings", title: "Settings", destination: .settings)
                    MenuItem(iconName: "feedback", title: "Feedback", destination: .feedback)
                    MenuItem(iconName: "lock", title: "Privacy", destination: .privacy, isSystemIcon: true)
                    MenuItem(iconName: "logout", title: "Log out", action: {
                        Task {
                            await authSession.signOut()
                            RevenueCatService.signOut()
                            // clear app storage
                            let defaults = UserDefaults.standard
                            if let bundleID = Bundle.main.bundleIdentifier {
                                defaults.removePersistentDomain(forName: bundleID)
                            }
                            defaults.synchronize()
                            clearSwiftData()
                        }
                    })
                }
                .listRowInsets(.init(top: 0, leading: 0, bottom: 0, trailing: 24))

                if let user = authSession.user, user.isInGroup(.dev) {
                    Section(header: SectionHeader(title: "Developers")) {
                        MenuItem(iconName: "settings", title: "Developer Options", destination: .developerOptions)
                            .listRowSeparator(.hidden, edges: .top)
                    }
                    .listRowInsets(.init(top: 0, leading: 0, bottom: 0, trailing: 24))
                }

                if let appVersion = appVersion {
                    VStack {
                        Text("Growthday version \(appVersion).\(buildNumber)")
                            .typography(.bodySmall)
                            .foregroundStyle(.textSecondary)
                    }
                    .frame(width: UIScreen.main.bounds.width, height: 72)
                    .listRowInsets(.init(top: 0, leading: 0, bottom: 0, trailing: 0))
                    .background(Color(.systemGray6))
                    .listRowSeparator(.hidden)
                }
            }
            .listStyle(PlainListStyle())
            .background(Color(.systemGray6))
            .environment(userProfileViewModel)
            .track("You")
            .navigationDestination(for: YouStackNavigationPath.self) { destination in
                switch destination {
                case .userProfile:
                    UserProfileView()
                case .searchNotes:
                    SearchNotesView()
                case .checklist:
                    ChecklistScreen()
                case .lifeScores:
                    LifeScoresScreen()
                case .giveAGift:
                    PlaceHolderView(text: "Give a Gift")
                case .referral:
                    ReferralScreen()
                case .billingAndMembership:
                    BillingScreen()
                case .developerOptions:
                    DeveloperOptionsScreen()
                case .settings:
                    Settings()
                case .feedback:
                    FeedbackScreen()
                case .privacy:
                    PrivacyScreen()
                case .paywallScreen:
                    PaywallScreen(
                        entitlements: Entitlement.baseSubscription,
                        offeringIdentifier: "mastery_default"
                    )
                }
            }
        }
    }
    
    func clearSwiftData() {
        do {
            try modelContext.delete(model: UnsavedJournal.self)
            try modelContext.delete(model: DashboardCardItemModel.self)
            try modelContext.delete(model: DashboardProgressItemModel.self)
            try modelContext.delete(model: BrickedMedia.self)
        } catch {
            print("Failed to clear Swift data: \(error.localizedDescription)")
        }
    }
}

struct SectionHeader: View {
    let title: String

    var body: some View {
        Text(title)
            .typography(.overline)
            .padding(.horizontal, 20)
            .alignmentGuide(.listRowSeparatorLeading) { _ in 0 }
    }
}

struct MenuItem: View {
    let iconName: String
    let title: String
    let action: (() -> Void)?
    let destination: YouStackNavigationPath?
    let isSystemIcon: Bool

    init(iconName: String, title: String, action: (() -> Void)? = nil, destination: YouStackNavigationPath? = nil, isSystemIcon: Bool = false) {
        self.iconName = iconName
        self.title = title
        self.action = action
        self.destination = destination
        self.isSystemIcon = isSystemIcon
    }

    var body: some View {
        HStack {
            if let action {
                Button(action: {
                    action()
                }) {
                  if isSystemIcon {
                    Image(systemName: iconName)
                      .font(.system(size: 24))
                      .fontWeight(.light)
                  } else {
                    Image(iconName)
                        .renderingMode(.template)
                        .resizable()
                        .frame(width: 24, height: 24)
                  }
                    Text(title)
                        .typography(.body)
                    Spacer()
                }
                .buttonStyle(.plain)
            } else if let destination {
                NavigationLink(value: destination) {
                    if isSystemIcon {
                      Image(systemName: iconName)
                        .font(.system(size: 24))
                        .fontWeight(.light)
                    } else {
                      Image(iconName)
                          .renderingMode(.template)
                          .resizable()
                          .frame(width: 24, height: 24)
                    }

                    Text(title)
                        .typography(.body)

                    Spacer()
                }
                .buttonStyle(.plain)
            }
        }
        .padding(.leading, 24)
        .padding(.vertical, 16)
        .alignmentGuide(.listRowSeparatorLeading) { _ in 0 }
    }
}

struct PlaceHolderView: View {
    let text: String
    @Environment(\.dismiss) private var dismiss

    var body: some View {
        HStack {
            // Placeholder view content
        }
        .toolbar {
            Toolbars.basic(text, dismiss: dismiss)
        }
        .navigationTitle(text)
    }
}

enum YouStackNavigationPath: Hashable {
    case userProfile
    case searchNotes
    case checklist
    case lifeScores
    case giveAGift
    case referral
    case billingAndMembership
    case settings
    case feedback
    case privacy
    case developerOptions
    case paywallScreen
}


struct YouStack_Previews: PreviewProvider {
    static var navigationPath = NavigationPath()

    static var previews: some View {
        YouStack(navigationPath: .constant(navigationPath))
    }
}


struct YouStackDeepLinkManager: DeepLinkFeatureManager {
    func handle(deepLink: String, navigationPath: Binding<NavigationPath>, selectedTab: Binding<AuthenticatedStackTab>, nestedTabRawValue: Binding<String>, player: MediaPlayerModel?) async -> Bool {
        
        if Router.match(url: deepLink, patterns: ["/profile/referral", "/settings/referral"]) != nil {
            selectedTab.wrappedValue = .you
            navigationPath.wrappedValue.append(YouStackNavigationPath.referral)
                   return true
        }
        
        if Router.match(url: deepLink, patterns:[ "/profile", "/profile/*"]) != nil {
            selectedTab.wrappedValue = .you
              navigationPath.wrappedValue.append(YouStackNavigationPath.userProfile)
                   return true
        }
        
        if Router.match(url: deepLink, patterns: ["/checklists", "/checklists/*", "/plan", "/plan/*"]) != nil {
            selectedTab.wrappedValue = .you
            navigationPath.wrappedValue.append(YouStackNavigationPath.checklist)
                   return true
        }
        
        if Router.match(url: deepLink, patterns: ["/subscription", "/subscription/*", "/buy", "/buy/*", "/buy-subscription",  "/buy-subscription/*"]) != nil  {
            selectedTab.wrappedValue = .you
            navigationPath.wrappedValue.append(YouStackNavigationPath.billingAndMembership)
                   return true
        }
        
        if Router.match(url: deepLink, patterns:[ "/notes", "/notes/*"]) != nil {
            selectedTab.wrappedValue = .you
            navigationPath.wrappedValue.append(YouStackNavigationPath.searchNotes)
                   return true
        }
        return false
    }
}
