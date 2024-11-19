import SwiftUI

struct ReferralHeader: View {
    var body: some View {
        VStack(spacing: 16) {
            Text("Earn 50% Commissions Promoting GrowthDay!!")
                .typography(.heading3)
                .multilineTextAlignment(.center)
            
            VideoPlayerInlineView(urlString: "https://fast.wistia.com/embed/medias/wt3jvq9bfi.m3u8")
                .frame(height: 200)
            
            
            VStack(alignment: .leading, spacing: 16) {
                Text("Get paid for promoting GrowthDay!")
                    .typography(.heading6)
                
                
                HStack(alignment: .top) {
                    Text("•").typography(.body)
                    Text("""
                Send people your affiliate link on this page to people. When they buy via your link you get paid.
                """).typography(.body)
                }
                HStack(alignment: .top) {
                    Text("•").typography(.body)
                    Text("""
                     Just enter your paypal address below (required for us to pay you), and our system will generate your referral link below!
                     """).typography(.body)
                }
                HStack(alignment: .top) {
                    Text("•").typography(.body)
                    Text("""
                     Promote your link and get 50% recurring commission on our mastery monthly offer ($49/mo) and 50% one-time on our annual offer ($499/yr). [Note: prices vary by location due to sales tax, etc).
                     """).typography(.body)
                }
                HStack(alignment: .top) {
                    Text("•").typography(.body)
                    Text("""
                     You can see all your results below! You can see how many Clicks you sent to your link, how many leads you've got (these are the number of people who have created a GrowthDay account via you at any level, including free trials), and then Paid Subscribers (these are the number of people who purchased and whom you get commissions on). Please note: It can take 3-5 days for a "paid subscriber" to show up below depending on when/where they purchase.
                     """).typography(.body)
                }
            }
            .multilineTextAlignment(.leading)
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
