import SwiftUI
import AVKit
import Kingfisher

struct SearchCard: View {
    var item: any Searchable
    var onTap: (() -> Void)?
    @Environment(MediaPlayerModel.self) private var player
    @State var isShowingUltraUpsell: Bool = false
    @State var isShowingPaywall: Bool = false

    func handlePress(item: Searchable) async {
        let context = SearchContext(player: player)
        
        let requiredEntitlements = item.requiredEntitlements?
            .compactMap { $0 }
            .compactMap { Entitlement(rawValue: $0) } ?? []
        
        if requiredEntitlements.isEmpty {
            await item.action(context: context)
            onTap?()
        } else {
            // Validate entitlements
            let canAccess = await RevenueCatService.hasValidEntitlement(requiredEntitlements)
            
            if canAccess {
                await item.action(context: context)
                onTap?()
            } else if requiredEntitlements.contains(.ultra) {
                isShowingUltraUpsell = true
            } else {
                self.isShowingPaywall = true
            }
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
                    Button(action: { Task { await handlePress(item: item) } }) {
                        cardContent(url: url, title: item.title)
                    }
                    .buttonStyle(PlainButtonStyle())
                    .sheet(isPresented: $isShowingUltraUpsell) {
                        UltraUpsellView()
                    }
                }
            }
        }
        .paywall(isPresenting: $isShowingPaywall)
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
}
