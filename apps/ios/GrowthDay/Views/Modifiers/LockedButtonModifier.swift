import SwiftUI
import RevenueCat
import RevenueCatUI

struct LockedButtonModifier: ViewModifier {
    let entitlements: [Entitlement]
    let placement: OfferPlacement

    @Environment(AuthSessionModel.self) private var authSession
    @State var isLocked: Bool = true
    @State var offering: RevenueCat.Offering?
    
    func authorize() async -> Bool {
        guard let user = authSession.user else { return true }
        
        if user.isInGroup(.dev) {
            return false
        }
        
        return await !RevenueCatService.hasValidEntitlement(entitlements)
    }
    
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
        .task { isLocked = await authorize() }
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
