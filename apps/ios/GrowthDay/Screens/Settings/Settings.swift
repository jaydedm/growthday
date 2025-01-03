import SwiftUI

struct Settings: View {
    @Environment(\.dismiss) private var dismiss

    var body: some View {
        List {
            Group {
                UserProfileInfoView()
                
                Rectangle()
                    .fill(.neutral200)
                    .frame(width: UIScreen.main.bounds.width, height: 10)
                
                AccountInfoView()

                Rectangle()
                    .fill(.neutral200)
                    .frame(width: UIScreen.main.bounds.width, height: 10)

                FeedbackView()
                
                Rectangle()
                    .fill(.neutral200)
                    .frame(width: UIScreen.main.bounds.width, height: 10)
                
                Section {
                    VStack(alignment: .leading) {
                        Text("Privacy")
                            .typography(.heading4)
                            .padding(.bottom, 20)
                        
                        NavigationLink(destination: { PrivacyScreen() }) {
                            VStack(alignment: .leading) {
                                Text("Data Privacy")
                                    .typography(.body)
                                    .foregroundStyle(.textPrimary)
                            }
                        }
                        .padding(.bottom, 16)
                    }
                }
            }
            .listSectionSeparator(.hidden)
        }
        .listRowSpacing(16)
        .listStyle(PlainListStyle())
        .background(Color(UIColor.systemBackground))
        .toolbar {
            Toolbars.basic("Settings", dismiss: dismiss)
        }
        .track("Settings")
    }
}


struct Settings_Previews: PreviewProvider {
    static var previews: some View {
        NavigationStack {
            Settings()
        }
    }
}
