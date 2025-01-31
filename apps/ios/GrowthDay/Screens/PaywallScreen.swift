import SwiftUI
import RevenueCat
import RevenueCatUI

struct PaywallScreen: View {
    let entitlements: [Entitlement]
    let offeringIdentifier: String
    @Environment(\.dismiss) var dismiss
    @State var offering: RevenueCat.Offering?

    var body: some View {
        ScrollView {
            if let offering {
                PaywallView(
                    offering: offering,
                    displayCloseButton: true
                )
                    .padding(.bottom, 60)
            }
        }
        .onAppear(perform: {
            getOfferings(for: offeringIdentifier)
        })
        .scrollIndicators(.hidden)
        .toolbar {
            Toolbars.basic("Manage Subscription", dismiss: dismiss)
        }
        .track("Paywall")
    }

    private func getOfferings(for identifier: String) {
        Task {
            if await !RevenueCatService.hasValidEntitlement(entitlements) {
                offering = await RevenueCatService.getOffering(by: identifier)
            }
        }
    }
}

#Preview {
    PaywallScreen(
        entitlements: Entitlement.baseSubscription, offeringIdentifier: "mastery_default"
    )
}
