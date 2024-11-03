import SwiftUI


struct ReferralSummary: View {
    @State private var paypalEmail: String = ""
    @State private var referralCode: String = ""
    @State private var isUpdatingEmail: Bool = false
    @State private var isUpdatingReferralCode: Bool = false
    @State private var initialPaypalEmail: String = ""
    
    var body: some View {
        ScrollView {
            VStack(spacing: 16) {
                ReferralHeader()
                
                ReferralStep1(
                    paypalEmail: $paypalEmail,
                    initialPaypalEmail: $initialPaypalEmail,
                    isUpdating: $isUpdatingEmail
                )

                if !paypalEmail.isEmpty {
                    ReferralStep2(
                        referralCode: $referralCode,
                        isUpdating: $isUpdatingReferralCode
                    )
                }
                
                if !paypalEmail.isEmpty && !referralCode.isEmpty {
                    ReferralStep3(referralCode: referralCode)
                }
                ReferralStep4()
                Spacer()
            }
            .padding()
        }
        .background(.neutral100)
        .onAppear {
            Task {
                await loadReferralProfile()
            }
        }
    }
    
    private func loadReferralProfile() async {
        let response = await GrowthDayAPI.query(request: .getReferralProfile())
        if let profile = response {
            self.paypalEmail = profile.paypalEmail!
            self.referralCode = profile.referralCode
            self.initialPaypalEmail = profile.paypalEmail!
        }
    }
}

struct ReferralSummaryPreviews: PreviewProvider {
    static var previews: some View {
        ReferralSummary()
    }
}
