import SwiftUI

struct LeaderboardReferralsView: View {
    @Environment(Leaderboards.self) private var leaderboards
    @Environment(AlertPopupModel.self) private var alertPopup
    @State var referralProfile: ReferralProfile?
    @State var referralEarningsSummary: ReferralEarningsSummary?
    @State var isProfileLoaded: Bool = false
    @State var newPayPalEmail: String = ""
    
    var body: some View {
        @Bindable var leaderboardBinding = leaderboards
        
        ScrollView {
            headerContent

            LeaderboardListView(
                leaderboard: $leaderboardBinding.referralsLeaderboard,
                onScrollEnd: {
                    Task {
                        if leaderboards.referralsNextToken != nil {
                            await leaderboards.loadMoreReferralsLeaderboards()
                        }
                    }
                },
                type: .referrals
            )
        }
        .onFirstAppear {
            Task {
                if let response = await GrowthDayAPI.query(request: .getReferralInfo()) {
                    withAnimation {
                        referralProfile = response.referralProfile
                        referralEarningsSummary = response.referralEarningsSummary
                        isProfileLoaded = true
                    }
                }
            }
        }
        .refreshable {
            Task {
                await leaderboards.getReferralLeaderboard()
            }
        }
        .background(.backgroundSecondary)
    }

    @ViewBuilder
    var headerContent: some View {
        VStack(spacing: 24) {
            VStack(spacing: 12) {
                Text("Get 50% commission for referring anyone to GrowthDay via your link! You will need a Paypal account to receive commissions. Enter it below.")
                    .multilineTextAlignment(.leading)
                    .typography(.caption)
                

                HStack {
                    VStack(alignment: .leading) {
                        Text("Ambassadors Link")
                            .typography(.bodySmall)
                            .foregroundColor(.textPrimary)
                        
                        Text(verbatim: "https://www.growthday.com/?via=\(referralProfile?.referralCode ?? "")")
                            .typography(.bodySmall)
                            .foregroundColor(.textSecondary)
                            .truncationMode(.head)
                    }
                    .frame(maxHeight: 50)
                    .padding(.horizontal, 8)
                    .padding(.vertical, 6)
                    .background {
                        RoundedRectangle(cornerRadius: 8)
                            .fill(.elevation1)
                    }
                    
                    Spacer()
                    
                    Button("Copy Link") {
                        UIPasteboard.general.string = "https://www.growthday.com/?via=\(referralProfile?.referralCode ?? "")"
                        alertPopup.message = "Link copied to clipboard!"
                        alertPopup.isError = false
                    }
                    .buttonStyle(.primarySmall)
                }
                
                if referralProfile?.paypalEmail == nil,
                   isProfileLoaded
                {
                    HStack {
                        TextField("Enter paypal email address", text: $newPayPalEmail)
                            .typography(.body)
                            .padding()
                            .background {
                                RoundedRectangle(cornerRadius: 8)
                                    .fill(.elevation1)
                            }
                        
                        Spacer()
                        
                        Button("Save") {
                            submitEmail()
                        }
                        .buttonStyle(.primarySmall)
                    }
                }
            }
            
            VStack(alignment: .leading, spacing: 16) {
                HStack {
                    Text("This Month")
                        .typography(.heading5)
                    Spacer()
                    NavigationLink(destination: { ReferralScreen() }) {
                        Text("Guidelines and Stats →")
                    }
                    .buttonStyle(.inline)
                }
                
                LazyVGrid(columns: [
                    GridItem(.flexible()),
                    GridItem(.flexible())
                ], spacing: 16) {
                    StatBox(value: "\(referralEarningsSummary?.totalVisitorCount ?? 0)", label: "Clicks")
                    StatBox(value: "\(referralEarningsSummary?.totalLeadsCount ?? 0)", label: "Leads")
                    StatBox(value: "\(referralEarningsSummary?.totalCustomerCount ?? 0)", label: "Paid Subscribers")
                    StatBox(value: "$\(referralEarningsSummary?.currentMonthEarnings ?? 0)", label: "Next Payout")
                }
                
                if let payDay = referralEarningsSummary?.nextPayDay {
                    StatBox(value: payDay.foundationDate.formatted(as: "dd MMMM"), label: "Payout Date")
                }
            }
        }
        .padding()
    }
    
    private func submitEmail() {
        Task {
            let response = await GrowthDayAPI.query(request: .getReferralProfile())
            
            if let existingProfile = response {
                if let response = await GrowthDayAPI.mutate(
                    request: .updateReferralProfile(
                        paypalEmail: newPayPalEmail,
                        referralCode: existingProfile.referralCode
                    )
                ) {
                    withAnimation {
                        referralProfile = response
                        alertPopup.message = "Successfully joined referral program!"
                        alertPopup.isError = false
                    }
                    
                    return
                }
                
                return
            } else {
                if let response = await GrowthDayAPI.mutate(request: .joinReferralProgram(paypalEmail: newPayPalEmail)) {
                    withAnimation {
                        referralProfile = response
                        alertPopup.message = "Successfully joined referral program!"
                        alertPopup.isError = false
                    }
                    
                    return
                }
            }
        }
        
        alertPopup.message = "Sorry, something went wrong."
        alertPopup.isError = true
        
        dismissKeyboard()
    }
}

struct StatBox: View {
    let value: String
    let label: String
    
    var body: some View {
        VStack(alignment: .leading, spacing: 4) {
            Text(value)
                .typography(.heading3)
            Text(label)
                .typography(.bodySmall)
                .foregroundColor(.secondary)
        }
        .frame(maxWidth: .infinity, alignment: .leading)
        .padding()
        .background(.elevation1)
        .cornerRadius(12)
        .shadow(color: .black.opacity(0.05), radius: 1, x: 0, y: 1)
    }
}
