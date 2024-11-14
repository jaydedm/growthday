import SwiftUI

struct ReferralHeader: View {
    var body: some View {
        VStack(spacing: 16) {
            VideoPlayerInlineView(urlString: "https://fast.wistia.com/embed/medias/wt3jvq9bfi.m3u8")
                      .frame(height: 200)
            
            Text("REFERRAL PROGRAM")
                .typography(.subHeading1)
                .foregroundColor(.accentColor)
            
            Text("Share GrowthDay with a friend")
                .typography(.heading3)
                .multilineTextAlignment(.center)
            
            Text("Earn Commissions for Referring Your Friends, Team and Family to GrowthDay!")
                .typography(.body)
                .foregroundColor(.textSecondary)
                .multilineTextAlignment(.center)
            
            VStack(alignment: .leading, spacing: 8) {
                Text("You’ll earn 25% recurring commission on these referred member levels:")
                    .typography(.body)
                   
                    .padding(.bottom, 4)
                
                VStack(alignment: .leading, spacing: 4) {
                    HStack {
                        Text("•").typography(.body)
                        Text("GrowthDay Pro Monthly: $29/mo").typography(.body)
                    }
                    HStack {
                        Text("•").typography(.body)
                        Text("GrowthDay Mastery Monthly: $49/mo").typography(.body)
                    }
                }
            }
            
            VStack(alignment: .leading, spacing: 8) {
                Text("You’ll earn 25% first order commissions on these referred member levels:")
                    .typography(.body)
                    .padding(.bottom, 4)
                
                VStack(alignment: .leading, spacing: 4) {
                    HStack {
                        Text("•").typography(.body)
                        Text("GrowthDay Pro Annual: $299/yr").typography(.body)
                    }
                    HStack {
                        Text("•").typography(.body)
                        Text("GrowthDay Mastery Annual: $499/yr").typography(.body)
                    }
                }
            }
            
            Spacer()
        }
        .multilineTextAlignment(.leading)
        .padding()
        .background(Color(UIColor.systemBackground))
        .cornerRadius(8)
    }
}

struct ReferralHeader_Previews: PreviewProvider {
    static var previews: some View {
        ReferralHeader()
    }
}
