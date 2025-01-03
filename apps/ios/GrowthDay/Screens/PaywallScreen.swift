import SwiftUI
import RevenueCat
import RevenueCatUI

struct PaywallScreen: View {
    let entitlements: [Entitlement] = Entitlement.baseSubscription
    let placement: OfferPlacement = .none
    @Environment(\.dismiss) var dismiss
    @State var offering: RevenueCat.Offering? = nil
    
    
    var body: some View {
        ScrollView {
            if let offering {
                PaywallView(offering: offering)
                    .padding(.bottom, 60)
            }
        }
        .onAppear(perform: { getOfferings(for: placement) })
        .scrollIndicators(.hidden)
        .toolbar {
            Toolbars.basic("Manage Subscription", dismiss: dismiss)
        }
        .track("Paywall")
    }
    
    private func getOfferings(for placement: OfferPlacement) {
        Task {
            if await !RevenueCatService.hasValidEntitlement(entitlements) {
                offering = await RevenueCatService.currentOffering(for: placement)
            }
        }
    }
}

#Preview {
    PaywallScreen()
}
