import SwiftUI
import RevenueCat

struct BillingScreen: View {
    @Environment(\.dismiss) private var dismiss
    @Environment(SubscriptionPlan.self) private var subscriptionPlan
    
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
                            Text(subscriptionPlan.name)
                        }
                        .padding(.bottom, 16)
                        
                        Spacer()
                        
                        NavigationLink("Change") {
                            Text("implement this later")
                        }
                        .buttonStyle(.inline)
                    }
                    
                    if let paymentAmount = subscriptionPlan.localizedPrice {
                        Text("Price")
                            .typography(.subHeading1)
                        Text(paymentAmount)
                            .padding(.bottom, 16)
                    }
                    
                    if let nextPaymentDate = subscriptionPlan.nextPayment {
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
        }
        NavigationLink("Cancel Subscription") {
            Text("implement this later")
        }
        .padding(.bottom, 16)
        .foregroundStyle(.red)
    }
}

#Preview {
    NavigationStack {
        BillingScreen()
            .environment(SubscriptionPlan())
    }
}

@Observable
class SubscriptionPlan {
    var name: String = "No Subscription"
    var localizedPrice: String? = nil
    var nextPayment: String? = nil
    
    func get() async {
        let currentSubscription = currentSubscription()
        let productId = currentSubscription?.value.productIdentifier
        
        if let productId, let product = await RevenueCatService.product(by: productId) {
            self.name = product.localizedTitle
            self.localizedPrice = "\(product.localizedPriceString) \(product.currencyCode ?? "")"
            self.nextPayment = currentSubscription?.value.expirationDate?.toYearMonthDay()
        }
    }
    
    func currentSubscription() -> Dictionary<String, EntitlementInfo>.Element? {
        let customerInfo = RevenueCatService.customerInfo
        let baseSubscriptionsLength = Entitlement.baseSubscription.count - 1
        var currentSubscription: Dictionary<String, EntitlementInfo>.Element? = nil
        
        for index in 0...baseSubscriptionsLength {
            let subscriptionId = Entitlement.baseSubscription[baseSubscriptionsLength - index].rawValue
            if let activeEntitlement = customerInfo?.entitlements.active.first(where: { $0.key == subscriptionId }) {
                currentSubscription = activeEntitlement
                break
            }
        }
        
        return currentSubscription
    }
}
