import SwiftUI
import RevenueCat
import RevenueCatUI

struct LockedButtonModifier: ViewModifier {
    let entitlements: [Entitlement]
    let placement: OfferPlacement

    @State var isLocked: Bool = true
    @State var offering: RevenueCat.Offering?
    
    func body(content: Content) -> some View {
        Group {
            if isLocked {
                Button(action: { getOfferings(for: placement)}) {
                    content
                        .disabled(true)
                }
            } else {
                content
            }
        }
        .task { isLocked = await !RevenueCatService.hasValidEntitlement(entitlements) }
        .sheet(item: $offering) { currentOffering in
            PaywallView(offering: currentOffering)
        }
    }
    
    
    
    private func getOfferings(for placement: OfferPlacement) {
        Task {
            if await !RevenueCatService.hasValidEntitlement(entitlements) {
                offering = await RevenueCatService.currentOffering(for: placement)
            }
        }
    }
}

extension View {
    func locked(
        _ entitlements: [Entitlement] = Entitlement.baseSubscription,
        for placement: OfferPlacement = .none
    ) -> some View {
        self.modifier(
            LockedButtonModifier(
                entitlements: entitlements,
                placement: placement
            )
        )
    }
}
