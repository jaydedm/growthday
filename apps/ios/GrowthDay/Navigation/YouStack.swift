import SwiftUI
import Amplify

struct YouStack: View {
    @Environment(AuthSessionModel.self) private var authSession
    @Environment(UserProfileViewModel.self) var userProfileViewModel
    @State var selectedEnvironment: EnvOptions = .dev
    let appVersion = Bundle.main.infoDictionary?["CFBundleShortVersionString"] as? String
    let defaults = UserDefaults.standard

    var body: some View {
        NavigationStack {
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
                    MenuItem(iconName: "my_profile", title: "My Profile") {
                        UserProfileView()
                    }
                    MenuItem(iconName: "notes", title: "Notes") {
                        SearchNotesView()
                    }
                    MenuItem(iconName: "checklist", title: "Checklist") {
                        ChecklistScreen()
                    }
                    MenuItem(iconName: "lifescore", title: "Life Scores") {
                        LifeScoresScreen()
                    }
                    MenuItem(iconName: "give_gift", title: "Give a Gift") {
                        PlaceHolderView(text: "Give a Gift")
                    }
                    MenuItem(iconName: "referral_program", title: "Referral Program") {
                        ReferralScreen()
                    }
                }

                Section(header: Text("Account").typography(.overline).padding(.horizontal, 12)) {
                    MenuItem(iconName: "billing_membership", title: "Billing & Membership") {
                        BillingScreen()
                    }
                    MenuItem(iconName: "settings", title: "Settings") {
                        Settings()
                    }
                    MenuItem(iconName: "feedback", title: "Feedback") {
                        FeedbackScreen()
                    }
                    
                    NavigationLink(destination: { PrivacyScreen() }) {
                        HStack {
                            Image(systemName: "lock")
                                .font(.system(size: 24))
                                .fontWeight(.light)
                            
                            Text("Privacy")
                                .font(.system(size: 14))
                                .fontWeight(.medium)
                            
                            Spacer()
                        }
                        .padding(.horizontal, 20)
                    }
                    .buttonStyle(PlainButtonStyle()).padding(.vertical, 2)

                    MenuItem(iconName: "logout", title: "Log out", action: {
                        Task {
                            await authSession.signOut()
                        }
                    }){}

                }

                Section(
                    header: Text("Developers").typography(.overline).padding(.horizontal, 12)
                ) {
                    Picker("Choose Environment, then restart", selection: $selectedEnvironment) {
                        ForEach(EnvOptions.allCases, id: \.self) {env in
                            Text(env.displayName)
                        }
                    }
                    .pickerStyle(.segmented)
                    .padding(.horizontal, 12)
                    .onAppear { selectedEnvironment = EnvOptions(rawValue: defaults.string(forKey: "amplifyEnvironment") ?? "amplify_outputs_dev") ?? .dev }
                    .onChange(of: selectedEnvironment, { defaults.set(selectedEnvironment.rawValue, forKey: "amplifyEnvironment")})
                }

                if let appVersion = appVersion{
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
        }
    }

}
struct MenuItem<Destination: View>: View {
    let iconName: String
    let title: String
    let action: (() -> Void)?
    let destination: Destination?

    init(iconName: String, title: String, action: (() -> Void)? = nil, @ViewBuilder destination: () -> Destination?) {
        self.iconName = iconName
        self.title = title
        self.action = action
        self.destination = destination()
    }

    var body: some View {
        VStack(spacing: 0) {
            if let action = action {
                Button(action: {
                    action()
                }) {
                    HStack {
                        Image(iconName)
                            .renderingMode(.template)
                            .resizable()
                            .frame(width: 24, height: 24)
                        Text(title)
                            .font(.system(size: 14))
                            .fontWeight(.medium)
                        Spacer()
                    }
                    .padding(.horizontal, 20)
                }
                .buttonStyle(PlainButtonStyle()).padding(.vertical,2)
            } else {

                HStack {
                    HStack {
                        Image(iconName)
                            .renderingMode(.template)
                            .resizable()
                            .frame(width: 24, height: 24)
                        Text(title)
                            .font(.system(size: 14))
                            .fontWeight(.medium)
                        Spacer()
                    }
                    .padding(.horizontal, 20)
                    .overlay(
                        NavigationLink(destination: destination) {
                            EmptyView()
                        }
                            .opacity(0)
                    )
                }.padding(.vertical,2)

            }
        }
    }
}

struct PlaceHolderView: View {
    let text: String
    @Environment(\.dismiss) private var dismiss

    var body: some View {
        HStack {

        }
        .toolbar {
            Toolbars.basic(text, dismiss: dismiss)
        }
        .navigationTitle(text)
    }
}

struct YouStack_Previews: PreviewProvider {
    static var previews: some View {
        YouStack()
    }
}
