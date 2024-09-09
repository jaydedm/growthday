import SwiftUI
import RevenueCat

struct BillingScreen: View {
    @Environment(\.dismiss) private var dismiss
    @Environment(SubscriptionPlan.self) private var subscriptionPlan
    
    var body: some View {
        VStack {
            Text("Plan Info")
                .typography(.heading4)
                .padding(.bottom, 20)
            
            Text(subscriptionPlan.name)
            
            if let paymentAmount = subscriptionPlan.localizedPrice {
                Text(paymentAmount)
            }
            
            if let nextPaymentDate = subscriptionPlan.nextPayment {
                Text(nextPaymentDate)
            }
            
            Spacer()
        }
        .toolbar {
            Toolbars.basic("Membership and Billing", dismiss: dismiss)
        }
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
