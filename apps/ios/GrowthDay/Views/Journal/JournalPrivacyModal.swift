import SwiftUI

struct JournalPrivacyModal: View {
    var body: some View {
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
            Text("[How we protect your information?](\(ShareUrls.privacy))")
                .typography(.body)
            Spacer()

        }.padding()
    }
}


