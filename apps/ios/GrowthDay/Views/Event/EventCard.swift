import SwiftUI
import Amplify
import Kingfisher

struct EventCard: View {
    var item: EventEntity
    var index: Int?
    var width: CGFloat?
    var parentId: String?
    @Environment(UserProfileViewModel.self) var userProfileViewModel
    @State var eventRSPV: EventRsvp? = nil
    @State var isRSVPLoading: Bool = true
    @State private var liveState: EntityLiveState?
    @State private var socialProofModel = SocialProofModel()

    private var cardWidth: CGFloat {
        width ?? UIScreen.main.bounds.width
    }

    private var cardHeight: CGFloat {
        cardWidth * (300 / 286)
    }

    private var imageHeight: CGFloat {
        cardWidth * (161 / 286)
    }

    var body: some View {
        VStack(alignment: .leading) {
            if let url = item.imageUrl {
                ZStack {
                    NavigationLink(value: LearnStackNavigationPath.eventDetail(eventId: item.id)) {
                        VStack(alignment: .leading){
                            eventHeader(url: url)
                            eventDetails
                                .padding(.horizontal, 8)
                        }
                    }
                    .simultaneousGesture(TapGesture().onEnded(trackClick))
                }
                
                Spacer()
                
                rsvpAndShareSection
                    .frame(width: cardWidth)
                    .onFirstAppear {
                        Task { await getEventRsvp() }
                    }
            }
        }
        .frame(width: cardWidth, height: cardHeight)
        .background(Color.neutral50)
        .cornerRadius(8)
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
        .onFirstAppear {
            Task {
                await socialProofModel.getOrCreate(item.id)
            }
        }
        .onAppear {
            initializeLiveState()
        }
    }

    @ViewBuilder
    private func eventHeader(url: URL) -> some View {
        KFImage(url)
            .resizable()
            .placeholder { ProgressView() }
            .aspectRatio(contentMode: .fill)
            .frame(width: cardWidth, height: imageHeight)
    }

    private var eventDetails: some View {
        VStack(alignment: .leading) {
            HStack {
                if liveState == .live {
                    Text("Live")
                        .typography(.caption)
                        .foregroundStyle(.white)
                        .padding(.horizontal, 6)
                        .padding(.vertical, 2)
                        .background(Color.red)
                }
                Text(item.formattedTime)
                    .typography(.body)
                    .lineLimit(1)
                    .foregroundColor(liveState != nil ? item.getDateTextColor(liveState: liveState!) : item.dateTextColor)
            }
            .padding(.vertical, 4)

            Text(item.title)
                .typography(.heading5)
                .foregroundColor(.textPrimary)
                .multilineTextAlignment(.leading)
            
            
            Text("\(socialProofModel.socialProof?.rsvpCount ?? 0) attending • \(socialProofModel.socialProof?.sharesCount ?? 0) share\((socialProofModel.socialProof?.sharesCount ?? 0 ) > 1 ? "s": "")")
                .typography(.body)
                .foregroundColor(.textPrimary)
                .multilineTextAlignment(.leading)
                .padding(.top, 2)
        }
    }

    private var rsvpAndShareSection: some View {
        VStack {
            Divider()
            HStack {
                if liveState == .upcoming && !isRSVPLoading {
                    if eventRSPV != nil {
                        goingBadge
                    } else {
                        rsvpButton
                    }
                }
                Spacer()
                if item.shareUrl != nil {
                    shareButton
                }
            }
        }
        .padding(.all)
    }

    @ViewBuilder
    private var goingBadge: some View {
        HStack(spacing: 8) {
            Image(systemName: "checkmark.circle.fill")
                .foregroundStyle(Color.green)
                .frame(width: 16, height: 16)
            Text("Going")
                .foregroundColor(.textPrimary)
                .typography(.caption)
        }
        .padding(.horizontal, 8)
        .padding(.vertical, 6)
        .background(Capsule().fill(Color.neutral50))
    }

    @ViewBuilder
    private var rsvpButton: some View {
        Button(action: {
            Task { await createEventRsvp() }
        }) {
            Text("RSVP")
        }
        .buttonStyle(.primarySmall)
        .locked(
            item.requiredEntitlements?
                .compactMap { entitlement in
                    if let entitlement {
                        return Entitlement(rawValue: entitlement)
                    } else {
                        return nil
                    }
                } ?? [],
            for: .eventRSVP
        )
    }

    @ViewBuilder
    private var shareButton: some View {
        if let shareUrl = item.shareUrl {
            Button(action: shareEventLink) {
                HStack {
                    ShareIcon()
                        .stroke(.textSecondary)
                        .frame(width: 14, height: 14)
                    Text("Share")
                }
                .typography(.caption)
                .foregroundStyle(.textSecondary)
            }
            .buttonStyle(.inline)
        }
    }

    // MARK: - Functions
    private func shareEventLink() {
        guard let shareUrl = item.shareUrl, let url = URL(string: shareUrl) else { return }
        socialProofModel.incrementShareCount()
        let activityViewController = UIActivityViewController(activityItems: [url], applicationActivities: nil)

        if let windowScene = UIApplication.shared.connectedScenes.first as? UIWindowScene,
           let rootViewController = windowScene.windows.first?.rootViewController {
            rootViewController.present(activityViewController, animated: true, completion: nil)
        }
    }

    private func getEventRsvp() async {
        guard let owner = userProfileViewModel.userProfile?.owner else {
            isRSVPLoading = false
            return }
        eventRSPV = await GrowthDayAPI.query(request: .getEventRsvp(owner: owner, parentId: item.id))
        isRSVPLoading = false
    }

    private func createEventRsvp() async {
        guard let owner = userProfileViewModel.userProfile?.owner,
              let publicProfileId = userProfileViewModel.userProfile?.publicProfileId else { return }
        isRSVPLoading = true
        eventRSPV = await GrowthDayAPI.query(
            request: .createEventRsvp(
                parentId: item.id,
                owner: owner,
                createdAt: Temporal.DateTime.now().iso8601String,
                parentType: EventRsvpParentType.event.rawValue,
                userProfileId: publicProfileId,
                eventStartTime: item.startTime?.iso8601String ?? "",
                socialProofId: item.id
            )
        )
                
        isRSVPLoading = false
    }
    
    private func trackClick() {
        Analytics.track(event: Click(
            id: item.id,
            type: .card,
            index: index,
            parentId: parentId,
            interactionSessionId: item.recommendationId,
            name: item.title
        ))
    }
    
    private func initializeLiveState() {
        liveState = item.liveState
        // get latest live state
        Task {
            if let response = await GrowthDayAPI.query(request: .getEventLiveState(id: item.id)) {
                liveState = response.liveState
            }
        }
        
    }
}
