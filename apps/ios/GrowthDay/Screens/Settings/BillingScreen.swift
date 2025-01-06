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
                        
                        if subscriptionPlan.isExternallyManaged() {
                            Button("Manage") {
                                let url = StatsigService.store(for: .webSubscriptionManagementUrl, defaultValue: "")
                                openUrl(URL(string: url)!)
                            }
                            .buttonStyle(.inline)
                        } else {
                            NavigationLink(value: YouStackNavigationPath.paywallScreen) {
                                switch subscriptionPlan.status {
                                case .active:
                                    Text("Manage")
                                case .expired:
                                    Text("Renew")
                                case .cancelled:
                                    Text("Renew")
                                case .none:
                                    Text("Subscribe")
                                }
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
                    if let customerInfo = await RevenueCatService.customerInfo(.fetchCurrent),
                       let url = URL(string: customerInfo.managementURL?.absoluteString ?? "")
                    {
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
