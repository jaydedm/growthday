import SwiftUI

struct ReferralStep4: View {
    private var referralCode: String = ""
    var body: some View {
        VStack(spacing: 20) {
            Text("Guidelines")
                .typography(.captionSemibold)
                .foregroundColor(.accent)
                .frame(maxWidth: .infinity, alignment: .leading)
            
            Text("By participating in the GrowthDay Referral Program, you agree to the following terms outlined in our [Referral Partner Agreement](https://www.growthday.com/partners). For additional information, please visit the [GrowthDay Referral Program FAQs](https://www.growthday.com/referral-faqs). \n\nAll commissions less cancels, free trial cancels, and refunds; all commissions subject to the terms of our Referral Program Agreement; all annual subscription commissions on first payment only. Commissions are for our Pro or Mastery plans. There are no commissions on free trials that cancel or fail to lead to a Pro or Mastery annual plan payment, or any other offer, product, or service offered by GrowthDay. \n\n**Please note**: You are paid via PayPal on or around the 15th of each month, so a PayPal account is required. If you do not have a PayPal account or fail to enter your PayPal email address in your referral program dashboard, we cannot pay you and you forfeit all referral rewards.")
                .typography(.body)
                .multilineTextAlignment(.leading)
            Spacer()
        }
        .padding()
        .background(Color(UIColor.systemBackground))
        .cornerRadius(8)
        
    }
}

struct ReferralStep4_Previews: PreviewProvider {
    static var previews: some View {
        ReferralStep4()
    }
}
