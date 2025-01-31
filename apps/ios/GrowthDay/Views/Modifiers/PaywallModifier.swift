import SwiftUI
import RevenueCat
import RevenueCatUI

struct PaywallModifier: ViewModifier {
    let entitlements: [Entitlement]
    let placement: OfferPlacement
    let fetchPolicy: CacheFetchPolicy
    @Binding var isPresenting: Bool
    @State var offering: RevenueCat.Offering?

    func body(content: Content) -> some View {
        content
            .onAppear(perform: {
                DispatchQueue.main.asyncAfter(deadline: .now() + 1, execute: {
                    getOfferings(for: placement)
                })
            })
            .onChange(of: isPresenting) { getOfferings(for: placement) }
            .sheet(item: $offering, onDismiss: { isPresenting = false }) { currentOffering in
                PaywallView(
                    offering: currentOffering,
                    fonts: CustomPaywallFontProvider(fontName: "Inter"),
                    displayCloseButton: true
                )
                    .track("Paywall")
            }
    }

    private func getOfferings(for placement: OfferPlacement) {
        guard isPresenting else { return }

        Task {
            if await !RevenueCatService.hasValidEntitlement(entitlements, cachePolicy: fetchPolicy) {
                offering = await RevenueCatService.currentOffering(for: placement)
            }
        }
    }
}

extension View {
    func paywall(
        _ entitlements: [Entitlement] = Entitlement.baseSubscription,
        for placement: OfferPlacement = .none,
        fetchPolicy: CacheFetchPolicy = .notStaleCachedOrFetched,
        isPresenting: Binding<Bool> = .constant(true)
    ) -> some View {
        self.modifier(
            PaywallModifier(
                entitlements: entitlements,
                placement: placement,
                fetchPolicy: fetchPolicy,
                isPresenting: isPresenting
            )
        )
    }
}
