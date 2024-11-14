import SwiftUI

struct ReferralStep3: View {
    var referralCode: String
    var body: some View {
        VStack(spacing: 20) {
            Text("Step 3")
                .typography(.captionSemibold)
                .foregroundColor(.accent).frame(maxWidth: .infinity, alignment: .leading)
            
            Text("Promote GrowthDay with Your Custom Referral Link via Email and Social Media to Earn 50% Commission")
                .typography(.body)
                .frame(maxWidth: .infinity, alignment: .leading)
            
            Image("ReferralStep3")
                .resizable()
                .aspectRatio(contentMode: .fit)
                .frame(height: 200)
                .cornerRadius(8)
            
            Text("Share your story about why you LOVE GrowthDay and why others should join. You'll receive credit for anyone who clicks your referral link, signs up and then goes on to a paid subscription of GrowthDay, as long as that person did not click or sign up through another referrer's link last. We credit the sale on “last click” so the more frequent you can promote, the better!")
                .typography(.body)
                .foregroundColor(.textSecondary)
            
            Button(action: {
                shareReferralLink()
            }) {
                Text("Share")
            }
            .buttonStyle(.primary)
            
            Spacer()
        }
        .padding()
        .background(Color(UIColor.systemBackground))
        .cornerRadius(8)
        .multilineTextAlignment(/*@START_MENU_TOKEN@*/.leading/*@END_MENU_TOKEN@*/)
        
    }
    
    private func shareReferralLink() {
            let url = URL(string: "https://www.growthday.com/?via=\(referralCode)")!
            let activityViewController = UIActivityViewController(activityItems: [url], applicationActivities: nil)
            
            if let windowScene = UIApplication.shared.connectedScenes.first as? UIWindowScene,
               let rootViewController = windowScene.windows.first?.rootViewController {
                rootViewController.present(activityViewController, animated: true, completion: nil)
            }
        }
    
}

// Preview
struct ReferralStep3_Previews: PreviewProvider {
    static var previews: some View {
        ReferralStep3(referralCode: "test")
    }
}
