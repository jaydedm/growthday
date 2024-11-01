import Foundation
import Amplify

@Observable class CommentList {
    var list: [CommentItem] = []
    var onCreateSubscription: AmplifyAsyncThrowingSequence<GraphQLSubscriptionEvent<CommentItem>>? = nil
    var onCreateSubscriptionState: SubscriptionConnectionState = .disconnected

    var createdCommentIds : Set<String> = []

    deinit {
        onCreateSubscription?.cancel()
    }

    func getCommentList(parentId: String?) async {
        guard parentId != nil else { return }

        if let response = await GrowthDayAPI.query(request: .listCommentsForEntity(entityId: parentId!)) {
            list = response.items
        }
    }

    func subscribeToCommentCreateEvents(parentId: String?) {
        guard parentId != nil else { return }
        if onCreateSubscriptionState != .disconnected { return }

        Task {
            onCreateSubscription = await GrowthDayAPI.subscribe(
                request: .onCreateSubscription(parentId: parentId!)
            )


            if let onCreateSubscription {
                for try await subscriptionEvent in onCreateSubscription {
                    handleCreationEvent(subscriptionEvent)
                }
            }
        }
    }

    func create(content: String, parentId: String) {
        Task {
           let htmlContent = "<p>\(content)</p>"
           if let response = await GrowthDayAPI.mutate(
                request: .createComment(content: htmlContent, parentId: parentId, threadId: parentId)
           ){
               createdCommentIds.insert(response.id)
               list.append(response)
           }
            
        }
    }

    func delete(_ comment: CommentItem) {
        guard let index = list.firstIndex(where: { $0.id == comment.id }) else { return }
        Task {
            let response = await GrowthDayAPI.mutate(
                request: .delete(comment, authMode: .amazonCognitoUserPools)
            )

            list.remove(atOffsets: [index])
        }
    }

    func handleCreationEvent(_ event: GraphQLSubscriptionEvent<CommentItem>) {
        switch event {
        case .connection(let connectionState):
            self.onCreateSubscriptionState = connectionState
        case .data(let result):
            switch result {
            case .success(let comment):
                if createdCommentIds.contains(comment.id){
                    createdCommentIds.remove(comment.id)
                }else{
                    list.append(comment)
                }
            case .failure(let error):
                print("error with onCreate Subscription event: \(error)")
            }
        }
    }
}
