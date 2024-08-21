import SwiftUI

struct AccountInfoView: View {
    @Environment(AuthSessionModel.self) private var authSession
    @State var localEmail = ""
    
    var body: some View {
        Section {
            ForEach(AccountInfoItems.allCases, id: \.self) { item in
                switch item {
                case .email:
                    VStack(alignment: .leading) {
                        Text("Account Info")
                            .typography(.heading4)
                            .padding(.bottom, 20)
                        
                        NavigationLink(destination: item.handleNavigation, label: { accountInfoItem(label: item.label, content: localEmail) })
                    }
                case .password:
                    NavigationLink(destination: item.handleNavigation, label: { accountInfoItem(label: item.label, content: "Change Password") })
                default:
                    NavigationLink(destination: item.handleNavigation, label: { accountInfoItem(label: item.label, content: "Not implemented yet") })
                }
            }
        }
        .onAppear {
            localEmail = authSession.user?.email ?? ""
        }
        .onChange(of: authSession.user?.email) {
            localEmail = authSession.user?.email ?? ""
        }
    }
    
    @ViewBuilder
    private func accountInfoItem(label: String, content: String?) -> some View {
        HStack {
            VStack(alignment: .leading) {
                Text(label)
                    .typography(.caption)
                    .foregroundStyle(.textSecondary)
                    .padding(.bottom, 1)
                Text(content ?? "")
                    .typography(.body)
                    .foregroundStyle(.textPrimary)
            }
            
            Spacer()
        }.padding(.bottom, 16)
    }
}

enum AccountInfoItems: CaseIterable {
    case email
    case billing
    case timezone
    case zipcode
    case password
    
    var label: String {
        switch self {
        case .email:
            "Email"
        case .billing:
            "Membership & Billing"
        case .timezone:
            "Timezone"
        case .zipcode:
            "Zip/Postal Code"
        case .password:
            "Security"
        }
    }
    
    @ViewBuilder
    func handleNavigation() -> some View {
        switch self {
        case .password:
            ChangePasswordScreen()
        case .email:
            ChangeEmailScreen()
        default:
            ChangePasswordScreen()
        }
    }
}
