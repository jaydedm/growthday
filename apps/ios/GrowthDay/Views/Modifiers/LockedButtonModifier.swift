import SwiftUI
import RevenueCat
import RevenueCatUI

struct LockedButtonModifier: ViewModifier {
    let entitlements: [Entitlement]
    let placement: OfferPlacement

    @Environment(AuthSessionModel.self) private var authSession
    @State var isLocked: Bool = true
    @State var offering: RevenueCat.Offering?

    func authorize(_ cachePolicy: CacheFetchPolicy = .notStaleCachedOrFetched) async {
        guard let user = authSession.user else { return }

        if user.isInGroup(.dev) {
            return isLocked = false
        }

        isLocked = await !RevenueCatService.hasValidEntitlement(entitlements, cachePolicy: cachePolicy)
    }

    func body(content: Content) -> some View {
        Group {
            if isLocked {
                Button(action: {
                    Task {
                        getOfferings(for: placement)
                    }
                }) {
                    content
                        .disabled(true)
                }
            } else {
                content
            }
        }
        .task { await authorize() }
        .sheet(item: $offering) { currentOffering in
            PaywallView(
                offering: currentOffering,
                displayCloseButton: true
            )
                .onRequestedDismissal {
                    Task {
                        await authorize(.fetchCurrent)
                    }
                }
                .track("Paywall")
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
