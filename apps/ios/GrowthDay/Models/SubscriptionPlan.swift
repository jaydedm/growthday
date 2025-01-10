import SwiftUI
import RevenueCat

@Observable
class SubscriptionPlan {
    var name: String = "No Subscription"
    var localizedPrice: String? = nil
    var nextPayment: String? = nil
    var customerInfo: CustomerInfo? = nil
    var currentSubscription: Dictionary<String, EntitlementInfo>.Element? = nil
    var status: SubscriptionStatus = .none
    
    func get() async {
        await refreshSubscription()
        await refreshStatus()
        await refreshPlanDetails()
        await syncSubscriptionAttributes()
    }
    
    func isExternallyManaged() -> Bool {
        customerInfo?.managementURL != nil
    }
    
    /// In the case where the user has multiple active entitlements, we set their active plan to the highest value entitlement.
    private func refreshSubscription() async {
        let baseSubscriptionsLength = Entitlement.baseSubscription.count - 1
        
        for index in 0...baseSubscriptionsLength {
            let subscriptionId = Entitlement.baseSubscription[baseSubscriptionsLength - index].rawValue
            if let activeEntitlement = customerInfo?.entitlements.active.first(where: { $0.key == subscriptionId }) {
                currentSubscription = activeEntitlement
                break
            }
        }
    }
    
    private func refreshStatus() async {
        if isActive() {
            status = .active
        }
        
        if isCancelled() {
            status = .cancelled
        }
        
        if isExpired() {
            status = .expired
        }
    }
    
    private func refreshPlanDetails() async {
        guard let productId = currentSubscription?.value.productIdentifier else { return }
        
        /// Handle google play edge case
        if let productPlanId = currentSubscription?.value.productPlanIdentifier,
           let subscriptionProduct = SubscriptionProduct(rawValue: productId + ":" + productPlanId)
        {
            self.name = subscriptionProduct.displayName
        } else if let product = await RevenueCatService.product(by: productId) {
            self.name = product.localizedTitle
            self.localizedPrice = "\(product.localizedPriceString) \(product.currencyCode ?? "")"
            self.nextPayment = currentSubscription?.value.expirationDate?.toYearMonthDay()
        }
    }
    
    private func isCancelled() -> Bool {
        let entitlement = currentSubscription?.value
        
        if let entitlement, entitlement.isActive, entitlement.unsubscribeDetectedAt != nil {
            return true
        }
        
        return false
    }
    
    private func isExpired() -> Bool {
        if customerInfo?.allPurchasedProductIdentifiers.isEmpty == false,
           customerInfo?.entitlements.active.isEmpty == true
        {
            return true
        }

        return false
    }
    
    private func isActive() -> Bool {
        if let activeSubscriptions = customerInfo?.entitlements.active {
            return !activeSubscriptions.isEmpty
        }
        
        return false
    }
    
    private func syncSubscriptionAttributes() async {
        switch status {
        case .active:
            await RevenueCatService.setAttributes(["active_sub_plan": name])
        case .cancelled:
            await RevenueCatService.setAttributes(["sub_status": status.rawValue])
        case .expired:
            await RevenueCatService.setAttributes(["sub_status": status.rawValue])
        default:
            return
        }
    }
  
    func listen() async {
        for try await _customerInfo in Purchases.shared.customerInfoStream {
            customerInfo = _customerInfo
            await self.get()
        }
    }
}

enum SubscriptionStatus: String {
    case active
    case cancelled
    case expired
    case none
}
