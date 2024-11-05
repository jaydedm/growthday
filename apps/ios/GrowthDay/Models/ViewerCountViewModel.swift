import SwiftUI
import Amplify

@Observable
class ViewerCountViewModel {
    private var onUpdateSubscription: AmplifyAsyncThrowingSequence<GraphQLSubscriptionEvent<SocialProof>>? = nil
    private var onUpdateSubscriptionState: SubscriptionConnectionState = .disconnected
    var viewerCount = 0
    deinit {
        onUpdateSubscription?.cancel()
    }

    func loadViewerCount(_ parentId: String) async {
        let data = await GrowthDayAPI.query(request: GraphQLRequest<SocialProof>.get(SocialProof.self, byIdentifier: .identifier(parentId: parentId)))

        if let count = data??.viewerCount {
            viewerCount = count
        }
    }

    func subscribe(_ parentId: String) {
        if onUpdateSubscriptionState != .disconnected { return }

        Task {
            onUpdateSubscription = await GrowthDayAPI.subscribe(
                request: .onSocialProofUpdate(parentId)
            )

            if let onUpdateSubscription {
                for try await subscriptionEvent in onUpdateSubscription {
                    handleUpdateEvent(subscriptionEvent)
                }
            }
        }
    }

    private func handleUpdateEvent(_ event: GraphQLSubscriptionEvent<SocialProof>) {
        switch event {
        case .connection(let connectionState):
            self.onUpdateSubscriptionState = connectionState
        case .data(let result):
            switch result {
            case .success(let socialProof):
            viewerCount = socialProof.viewerCount ?? 0
            case .failure(let error):
                print("Error with onUpdateSocialProof Subscription event: \(error)")
            }
        }
    }
}
