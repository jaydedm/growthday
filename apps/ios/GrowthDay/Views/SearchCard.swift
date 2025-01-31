import SwiftUI
import AVKit
import Kingfisher
import RevenueCat
import RevenueCatUI

struct SearchCard: View {
    var item: any Searchable
    var onTap: (() -> Void)?
    @Environment(MediaPlayerModel.self) private var player
    @State var isShowingUltraUpsell: Bool = false
    @State var isShowingPaywall: Bool = false
    @State private var currentOffering: RevenueCat.Offering?

    func handlePress() async {
        dismissKeyboard()
        let context = SearchContext(player: player)

        if await shouldShowOneTimePurchasePaywall() {
            let contentId = item.rootEntityId != nil ? item.rootEntityId! : item.id
            await RevenueCatService.setAttributes(["content_id": contentId])
            await showPaywall()
        } else if await shouldShowUltraPaywall() {
            isShowingUltraUpsell = true
        } else {
            await item.action(context: context)
            onTap?()
        }
    }

    var body: some View {
        if item.imageUrl == nil { EmptyView() }

        HStack {
            if let url = item.imageUrl {
                if item.entityType == .challenge {
                    NavigationLink(destination: ChallengeScreen(challengeId: item.id)) {
                        cardContent(url: url, title: item.title)
                            .foregroundColor(.textPrimary)
                    }
                } else {
                    Button(action: { Task { await handlePress() } }) {
                        cardContent(url: url, title: item.title)
                    }
                    .buttonStyle(PlainButtonStyle())
                    .sheet(item: $currentOffering) { currentOffering in
                        PaywallView(
                            offering: currentOffering,
                            displayCloseButton: true
                        )
                            .track("Paywall")
                    }
                    .sheet(isPresented: $isShowingUltraUpsell) {
                        UltraUpsellView()
                    }
                }
            }
        }
    }

    @ViewBuilder
    private func cardContent(url: URL, title: String) -> some View {
        ZStack {
            KFImage(url)
                .resizable()
                .placeholder {
                    ProgressView()
                }
                .aspectRatio(contentMode: .fill)
                .frame(width: 160, height: 90)
                .clipShape(RoundedRectangle(cornerRadius: 8))
        }

        Text(title)
            .typography(.heading6)
    }

    private func shouldShowUltraPaywall() async -> Bool {
        var hasValidEntitlement = false
        var itemRequiresUltraEntitlement = false

        if let entitlements = item.requiredEntitlements?.compactMap({ Entitlement(rawValue: $0 ?? "") }) {
            hasValidEntitlement = await RevenueCatService.hasValidEntitlement(entitlements)
            itemRequiresUltraEntitlement = entitlements.contains(.ultra)
        }

        return !hasValidEntitlement && itemRequiresUltraEntitlement
    }

    private func shouldShowOneTimePurchasePaywall() async -> Bool {
        guard let entitlements = item.requiredEntitlements?.compactMap({ Entitlement(rawValue: $0 ?? "") }) else { return false }
        let hasValidEntitlement = await RevenueCatService.hasValidEntitlement(entitlements)
        let hasOneTimeOffer = await RevenueCatService.hasOneTimeOffer(entitlements)

        return !hasValidEntitlement && hasOneTimeOffer
    }

    private func showPaywall() async {
        if let offering = await RevenueCatService.currentOffering(for: .searchCard) {
            currentOffering = offering
        }
    }
}
