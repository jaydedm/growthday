import SwiftUI
import iPhoneNumberField

struct AccountInfoView: View {
    @Environment(AuthSessionModel.self) private var authSession
    @Environment(SubscriptionPlan.self) private var subscriptionPlan
    
    var body: some View {
        Section {
            ForEach(AccountInfoItems.allCases, id: \.self) { item in
                switch item {
                case .email:
                    VStack(alignment: .leading) {
                        Text("Account Info")
                            .typography(.heading4)
                            .padding(.bottom, 20)
                        
                        NavigationLink(destination: item.handleNavigation) {
                            accountInfoItem(label: item.label, content: authSession.user?.email ?? "")
                        }
                    }
                case .password:
                    NavigationLink(destination: item.handleNavigation) {
                        accountInfoItem(label: item.label, content: "Change Password")
                    }
                case .zipcode:
                    NavigationLink(destination: item.handleNavigation) {
                        accountInfoItem(label: item.label, content: authSession.user?.zipcode ?? "Add Zipcode")
                    }
                case .phone:
                    NavigationLink(destination: item.handleNavigation) {
                        phoneNumberItem(label: item.label, phoneNumber: authSession.user?.phoneNumber ?? "")
                    }
                case .billing:
                    NavigationLink(destination: item.handleNavigation) {
                        accountInfoItem(label: item.label, content: subscriptionPlan.name)
                    }
                case .timezone:
                    NavigationLink(destination: item.handleNavigation) {
                        if let timezone = authSession.user?.timezone {
                            accountInfoItem(label: item.label, content: TimezoneList[timezone]?.name ?? timezone)
                        } else {
                            accountInfoItem(label: item.label, content: "Add Timezone")
                        }
                    }
                }
            }
        }
    }
    
    @ViewBuilder
    private func accountInfoItem(label: String, content: String) -> some View {
        HStack {
            VStack(alignment: .leading) {
                Text(label)
                    .typography(.caption)
                    .foregroundStyle(.textSecondary)
                    .padding(.bottom, 1)
                Text(content)
                    .typography(.body)
                    .foregroundStyle(.textPrimary)
            }
            
            Spacer()
        }
        .padding(.bottom, 16)
    }
    
    @ViewBuilder
    private func phoneNumberItem(label: String, phoneNumber: String) -> some View {
        HStack {
            VStack(alignment: .leading) {
                Text(label)
                    .typography(.caption)
                    .foregroundStyle(.textSecondary)
                    .padding(.bottom, 1)
                if phoneNumber.isEmpty {
                    Text("Add Phone Number")
                        .typography(.body)
                        .foregroundStyle(.textPrimary)
                } else {
                    iPhoneNumberField("Phone Number", text: .constant(phoneNumber))
                        .font(UIFont.systemFont(ofSize: 14))
                        .flagHidden(false)
                        .prefixHidden(false)
                        .clearButtonMode(.never)
                        .disabled(true)
                        .foregroundColor(.textPrimary)
                        .typography(.body)
                }
            }
            Spacer()
        }
        .padding(.bottom, 16)
    }
}

enum AccountInfoItems: CaseIterable {
    case email
    case billing
    case timezone
    case zipcode
    case password
    case phone
    
    var label: String {
        switch self {
        case .email:
            "Email"
        case .phone:
            "Phone"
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
        case .zipcode:
            ChangeZipcodeScreen()
        case .phone:
            ChangePhoneScreen()
        case .timezone:
            ChangeTimezoneScreen()
        case .billing:
            BillingScreen()
        }
    }
}
