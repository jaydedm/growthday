import SwiftUI
import RevenueCat
import RevenueCatUI

struct BillingScreen: View {
    @Environment(\.dismiss) private var dismiss
    @Environment(SubscriptionPlan.self) private var subscriptionPlan
    @Environment(\.openURL) private var openUrl
    @State var isShowingPaywall = false
    
    var body: some View {
        ScrollView {
            HStack {
                VStack(alignment: .leading) {
                    Text("Plan Info")
                        .typography(.heading4)
                        .padding(.vertical, 16)
                    
                    HStack(alignment: .top) {
                        VStack(alignment: .leading) {
                            Text("Subscription Plan")
                                .typography(.subHeading1)
                            
                            switch subscriptionPlan.status {
                            case .active:
                                Text(subscriptionPlan.name)
                            case .expired:
                                Text("Expired")
                            case .cancelled:
                                Text("Cancelled")
                            case .none:
                                Text(subscriptionPlan.name)
                            }
                        }
                        .padding(.bottom, 16)
                        
                        Spacer()
                        
                        switch subscriptionPlan.status {
                        case .active:
                            Button("Manage") {
                                Task {
                                    if let url = await subscriptionPlan.getManagementUrl() {
                                        openUrl(url)
                                    }
                                }
                            }
                            .buttonStyle(.inline)
                        case .expired:
                            NavigationLink(value: YouStackNavigationPath.paywallScreen) {
                                Text("Renew")
                            }
                            .buttonStyle(.inline)
                        case .cancelled:
                            NavigationLink(value: YouStackNavigationPath.paywallScreen) {
                                Text("Renew")
                            }
                            .buttonStyle(.inline)
                        case .none:
                            NavigationLink(value: YouStackNavigationPath.paywallScreen) {
                                Text("Subscribe")
                            }
                            .buttonStyle(.inline)
                        }
                    }
                    
                    if subscriptionPlan.status == .active,
                       let paymentAmount = subscriptionPlan.localizedPrice,
                       let nextPaymentDate = subscriptionPlan.nextPayment
                    {
                        Text("Price")
                            .typography(.subHeading1)
                        
                        Text(paymentAmount)
                            .padding(.bottom, 16)
                        
                        Text("Next Payment Date")
                            .typography(.subHeading1)
                        
                        Text(nextPaymentDate)
                            .padding(.bottom, 16)
                    }
                }
                .padding(.horizontal, 16)
                
                Spacer()
            }
            .toolbar {
                Toolbars.basic("Membership and Billing", dismiss: dismiss)
            }
            .track("Billing")
        }
        
        if subscriptionPlan.status == .active {
            Button("Cancel Subscription") {
                Task {
                    if let url = await subscriptionPlan.getManagementUrl() {
                        openUrl(url)
                    }
                }
            }
            .padding(.bottom, 16)
            .foregroundStyle(.red)
        }
    }
}

#Preview {
    NavigationStack {
        BillingScreen()
            .environment(SubscriptionPlan())
    }
}
