import SwiftUI

struct PrivacyScreen: View {
    @Environment(\.dismiss) private var dismiss
    @Environment(\.openURL) private var openUrl
    
    var body: some View {
        List {
            Section {
                ForEach(PrivacyScreens.allCases, id: \.self) { screen in
                    NavigationLink(screen.label) {
                        screen.destination()
                    }
                    .padding(.vertical, 8)
                }
            }
            
            Section {
                Button(action: {
                    openUrl(URL(string: "https://www.growthday.com/privacy")!)
                }) {
                    HStack {
                        Text("For more information, read our")
                            .typography(.bodySmall)
                            .foregroundStyle(.textSecondary)
                        
                        Text("Privacy Policy")
                            .typography(.bodySmall)
                            .foregroundStyle(.blue)
                        
                        Spacer()
                    }
                }
                .multilineTextAlignment(.leading)
                .listRowSeparator(.hidden)
            }
        }
        .listStyle(PlainListStyle())
        .background(Color(.systemGray6))
        .toolbar {
            Toolbars.basic("Privacy", dismiss: dismiss)
        }
        .track("Privacy")
    }
}

#Preview {
    NavigationStack {
        PrivacyScreen()
    }
}


enum PrivacyScreens: CaseIterable {
    case protect
    case profile
    
    var label: String {
        switch self {
        case .protect:
            "How we protect you"
        case .profile:
            "Choose a new profile name"
        }
    }
    
    var content: [String] {
        switch self {
        case .protect:
            [
                "GrowthDay employees can’t read your Journal entries, your notes, or your personal scores. This information is protected with the highest levels of encryption, and we have stringent security processes in place for our personnel.",
                "No-one in the GrowthDay community, including our coaches, can see any of your activity apart from public comments you make.",
                "You can post comments to coaches and the GrowthDay community under any name."
            ]
        default:
            [""]
        }
    }
    
    @ViewBuilder
    func destination() -> some View {
        switch self {
        case .protect:
            ProtectionView(title: self.label, content: self.content)
        case .profile:
            ChangeUserProfileNameScreen()
        }
    }
}

struct ProtectionView: View {
    var title: String
    var content: [String]
    @Environment(\.dismiss) private var dismiss
    
    var body: some View {
        List {
            Section {
                Text(title)
                    .typography(.heading2)
                
                ForEach(content, id: \.self) { text in
                    HStack(alignment: .top) {
                        Image(systemName: "circle.fill")
                            .font(.system(size: 8))
                            .padding(.trailing, 8)
                            .padding(.top, 6)
                        Text(text)
                            .typography(.bodySmall)
                    }
                }
            }
            .listRowSeparator(.hidden)
        }
        .listStyle(PlainListStyle())
        .toolbar {
            Toolbars.basic("Privacy", dismiss: dismiss)
        }
    }
}
