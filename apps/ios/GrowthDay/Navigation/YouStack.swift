import SwiftUI
import Amplify

struct YouStack: View {
    @Environment(AuthSessionModel.self) private var authSession
    let appVersion = Bundle.main.infoDictionary?["CFBundleShortVersionString"] as? String
    @State var selectedEnvironment: EnvOptions = .dev
    let defaults = UserDefaults.standard
    @Environment(UserProfileViewModel.self) var userProfileViewModel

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
                                    ImageInput(height: $0.height, width: $0.width, URL: $0.s3Key)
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
                .listRowInsets(.init(top: 0, leading: 0, bottom: 0, trailing: 0))
                .padding(.bottom, 20)
                .background(Color(.systemGray6))

                Section {
                    MenuItem(iconName: "my_profile", title: "My Profile", destination: .userProfile)
                    MenuItem(iconName: "notes", title: "Notes", destination: .searchNotes)
                    MenuItem(iconName: "checklist", title: "Checklist", destination: .checklist)
                    MenuItem(iconName: "lifescore", title: "Life Scores", destination: .lifeScores)
                    MenuItem(iconName: "give_gift", title: "Give a Gift", destination: .giveAGift)
                    MenuItem(iconName: "referral_program", title: "Referral Program", destination: .referral)
                }

                Section(header: Text("Account").typography(.overline).padding(.horizontal, 12)) {
                    MenuItem(iconName: "billing_membership", title: "Billing & Membership", destination: .billingAndMembership)
                    MenuItem(iconName: "settings", title: "Settings", destination: .settings)
                    MenuItem(iconName: "feedback", title: "Feedback", destination: .feedback)
                    MenuItem(iconName: "lock", title: "Privacy", destination: .privacy, isSystemIcon: true)
                    MenuItem(iconName: "logout", title: "Log out", action: {
                        Task {
                            await authSession.signOut()
                        }
                    })
                }

                Section(header: Text("Developers").typography(.overline).padding(.horizontal, 12)) {
                    Picker("Choose Environment, then restart", selection: $selectedEnvironment) {
                        ForEach(EnvOptions.allCases, id: \.self) { env in
                            Text(env.displayName)
                        }
                    }
                    .pickerStyle(.segmented)
                    .padding(.horizontal, 12)
                    .onAppear {
                        selectedEnvironment = EnvOptions(rawValue: defaults.string(forKey: "amplifyEnvironment") ?? "amplify_outputs_dev") ?? .dev
                    }
                    .onChange(of: selectedEnvironment) {
                        defaults.set(selectedEnvironment.rawValue, forKey: "amplifyEnvironment")
                    }
                }

                if let appVersion = appVersion {
                    VStack {
                        Text("Growthday version \(appVersion)")
                            .font(.caption)
                            .foregroundColor(Color(.systemGray))
                    }
                    .frame(maxWidth: .infinity)
                    .padding(.top, 20)
                    .listRowInsets(.init(top: 0, leading: 0, bottom: 0, trailing: 0))
                    .padding(.bottom, 20)
                    .background(Color(.systemGray6))
                }
            }
            .padding(EdgeInsets(top: 0, leading: -20, bottom: 0, trailing: -20))
            .listStyle(PlainListStyle())
            .background(Color(.systemGray6))
            .environment(userProfileViewModel)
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
                case .settings:
                    Settings()
                case .feedback:
                    FeedbackScreen()
                case .privacy:
                    PrivacyScreen()
                }
            }
        }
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
        VStack(spacing: 0) {
            if let action {
                Button(action: {
                    action()
                }) {
                    HStack {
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
                            .font(.system(size: 14))
                            .fontWeight(.medium)
                        Spacer()
                    }
                    .padding(.horizontal, 20)
                }
                .buttonStyle(PlainButtonStyle())
                .padding(.vertical, 2)
            } else if let destination {

                NavigationLink(value: destination){
                    HStack {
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
                            .font(.system(size: 14))
                            .fontWeight(.medium)
                        Spacer()
                    }
                    .padding(.horizontal, 20)
                }
                .padding(.vertical, 2)
            }
        }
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
}


struct YouStack_Previews: PreviewProvider {
    static var navigationPath = NavigationPath()

    static var previews: some View {
        YouStack(navigationPath: .constant(navigationPath))
    }
}
