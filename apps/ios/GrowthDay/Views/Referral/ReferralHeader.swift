import SwiftUI

struct ReferralHeader: View {
    var body: some View {
        VStack(spacing: 16) {
            Text("Earn 50% Commissions Promoting GrowthDay!")
                .typography(.heading3)
                .multilineTextAlignment(.center)
            
            
            VStack(alignment: .leading, spacing: 16) {
                Text("Get Paid for Promoting GrowthDay!")
                    .typography(.heading6)
                
                
                HStack(alignment: .top) {
                    Text("•").typography(.body)
                    Text("""
                **Enter your PayPal email address below** (required for us to pay you), and our system will generate your Custom Referral Link.
                """).typography(.body)
                }
                HStack(alignment: .top) {
                    Text("•").typography(.body)
                    Text("""
                     **Share your Custom Referral Link** with people! When they buy via your link, you get paid.
                     """).typography(.body)
                }
                HStack(alignment: .top) {
                    Text("•").typography(.body)
                    Text("""
                     **Promote your Custom Referral Link and get 50% recurring commission** on our GrowthDay Monthly offer ($49/mo) and/or Annual offer ($499/yr). [**Note**: prices vary by location due to sales tax, etc.]
                     """).typography(.body)
                }
                HStack(alignment: .top) {
                    Text("•").typography(.body)
                    Text("""
                     **View your results below!** You'll see how many **Clicks** you sent to your link, how many **Leads** you've got (these are the number of people who have created a GrowthDay account via you at any level, including Free Trials), and then **Paid Subscribers** (these are the number of people who purchased and whom you get commissions on). [**Note**: It can take 3-5 days for a "paid subscriber" to show up below depending on when/where they purchase.]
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
