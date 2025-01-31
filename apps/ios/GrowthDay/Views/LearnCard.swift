import SwiftUI
import AVKit
import Kingfisher
import RevenueCatUI
import RevenueCat

struct LearnCard: View {
    var item: any Searchable
    var index: Int?
    var parentId: String?
    @Environment(MediaPlayerModel.self) private var player
    @State private var currentOffering: RevenueCat.Offering?

    var body: some View {
        if let url = item.imageUrl {
            VStack {
                Button(action: { Task { await handlePress() } }) {
                    KFImage(url)
                        .resizable()
                        .placeholder {
                            ProgressView()
                        }
                        .aspectRatio(contentMode: .fill)
                        .clipShape(RoundedRectangle(cornerRadius: 8))
                }
                .sheet(item: $currentOffering) { currentOffering in
                    PaywallView(
                        offering: currentOffering,
                        displayCloseButton: true
                    )
                        .track("Paywall")
                }
            }
            .onFirstAppear {
                Analytics.track(
                    event: ElementVisible(
                        id: item.id,
                        type: .card,
                        index: index,
                        parentId: parentId,
                        name: item.title,
                        interactionSessionId: item.recommendationId
                    )
                )
            }
        }
    }

    private func handlePress() async {
        await RevenueCatService.setAttributes(["content_id": item.id])

        if await shouldShowOneTimePurchasePaywall() {
            await showPaywall()
        } else {
            await item.action(context: SearchContext(player: player))
        }

        Analytics.track(event: Click(
            id: item.id,
            type: .card,
            index: index,
            parentId: parentId,
            interactionSessionId: item.recommendationId,
            name: item.title
        ))
    }

    private func shouldShowOneTimePurchasePaywall() async -> Bool {
        guard let entitlements = item.requiredEntitlements?.compactMap({ Entitlement(rawValue: $0 ?? "") }) else { return false }
        let hasValidEntitlement = await RevenueCatService.hasValidEntitlement(entitlements)
        let hasOneTimeOffer = await RevenueCatService.hasOneTimeOffer(entitlements)

        return !hasValidEntitlement && hasOneTimeOffer
    }

    private func showPaywall() async {
        if let offering = await RevenueCatService.currentOffering(for: .learnCard) {
            currentOffering = offering
        }
    }
}
