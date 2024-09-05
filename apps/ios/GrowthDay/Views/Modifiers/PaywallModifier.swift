import SwiftUI
import RevenueCat
import RevenueCatUI

struct PaywallModifier: ViewModifier {
    let entitlements: [Entitlement]
    
    @State var offering: Offering? = nil
    
    func body(content: Content) -> some View {
        content
        .onAppear(perform: getOfferings)
        .sheet(item: $offering) { currentOffering in
            PaywallView(offering: currentOffering)
        }
    }
    
    private func getOfferings() {
        Task {
            if await !RevenueCatService.hasValidEntitlement(entitlements) {
                offering = await RevenueCatService.currentOffering(for: .onboarding)
            }
        }
    }
}

extension View {
    func paywall(_ entitlements: [Entitlement] = Entitlement.baseSubscription) -> some View {
        self.modifier(PaywallModifier(entitlements: entitlements))
    }
}
