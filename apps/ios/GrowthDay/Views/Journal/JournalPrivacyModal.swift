import SwiftUI

struct JournalPrivacyModal: View {
    var body: some View {
        NavigationView {
            ScrollView(showsIndicators: false){
                VStack(alignment: .center) {
                    Spacer()
                    Image(systemName: "checkmark.shield.fill")
                        .resizable()
                        .scaledToFit()
                        .foregroundColor(.accent)
                        .frame(height: 120)
                    Text("100% private")
                        .typography(.heading4)
                    Text("We take your privacy seriously. That’s why we’ve built GrowthDay with rock-solid security to ensure that your personal information is yours alone.")
                        .typography(.body)
                        .foregroundColor(.textSecondary)
                        .multilineTextAlignment(.center)
                        .padding(.vertical, 4)
                    
                    NavigationLink( destination: ProtectionView(title: PrivacyScreens.protect.label, content: PrivacyScreens.protect.content)
                    ) {
                        Text("How we protect your information?")
                            .typography(.body)
                    }
                    
                    Spacer()
                    
                }.padding()
            }
        }
    }
}


