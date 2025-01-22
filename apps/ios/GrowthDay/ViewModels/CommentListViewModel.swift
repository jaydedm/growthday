import Foundation
import Amplify

@Observable class CommentListViewModel {
    var list: [CommentItem] = []
    var onCreateSubscription: AmplifyAsyncThrowingSequence<GraphQLSubscriptionEvent<CommentItem>>? = nil
    var onCreateSubscriptionState: SubscriptionConnectionState = .disconnected

    var onCommentUpdateSubscription: AmplifyAsyncThrowingSequence<GraphQLSubscriptionEvent<CommentItem>>?
    var onCommentUpdateSubscriptionState: SubscriptionConnectionState = .disconnected

    var onCommentDeleteSubscription: AmplifyAsyncThrowingSequence<GraphQLSubscriptionEvent<CommentItem>>?
    var onCommentDeleteSubscriptionState: SubscriptionConnectionState = .disconnected

    var imageInputs: [ImageInput] = []
    var isImageProcessing: Bool = false
    var createdCommentIds : Set<String> = []
    var isLoading: Bool = true
    var isModerator: Bool = false

    deinit {
        onCreateSubscription?.cancel()
        onCommentUpdateSubscription?.cancel()
        onCommentDeleteSubscription?.cancel()
    }

    var selfPublicProfileId = ""
    var parentId:String? = nil
    var threadId:String? = nil
    var parentType:CommentParentType = .entity
    var commentType:CommentType = .comment
    private var nextToken: String? = nil
    var hasMoreData: Bool = true
    private var isFetching: Bool = false

    private var currentTask: Task<Void, Never>?
    var isCommentSelectedForReply: Bool = false

    func getCommentList(parentId: String, selfPublicProfileId: String, threadId: String, parentType: CommentParentType, commentType: CommentType, isModerator: Bool) async {
        guard selfPublicProfileId != nil else { return }

        self.parentId = parentId
        self.threadId = threadId
        self.parentType = parentType
        self.commentType = commentType
        self.isModerator = isModerator

        self.selfPublicProfileId  = selfPublicProfileId
        await loadMoreComments()
    }

    func loadMoreComments() async {
        guard !isFetching && hasMoreData else { return }
        isFetching = true
        guard parentId != nil else { return }
        guard threadId != nil else { return }

        // Cancel any existing task before starting a new one
        currentTask?.cancel()

        currentTask = Task {
            await MainActor.run { isFetching = true }
            defer {
                Task { @MainActor in
                    self.isFetching = false
                }
            }

            guard let response =  await GrowthDayAPI.query(
                request: .listCommentByThreadIdAndParentId(
                    parentId: parentId!,
                    threadId: threadId!,
                    sortDirection: "DESC",
                    nextToken: nextToken
                )
            ) else {
                await MainActor.run { self.hasMoreData = false }
                return
            }

            let newComments = response.items.reversed()

            await MainActor.run {
                self.list.insert(contentsOf: newComments, at: 0)
                self.nextToken = response.nextToken
                self.hasMoreData = response.nextToken != nil
                self.isLoading = false
            }

        }
    }

    func cancelCurrentTask() {
        currentTask?.cancel()
        currentTask = nil
    }



    func subscribeToCommentCreateEvents() {
        guard let parentId else { return }

        if onCreateSubscriptionState != .disconnected { return }

        Task {
            onCreateSubscription = await GrowthDayAPI.subscribe(
                request: .onCreateSubscription(parentId: parentId)
            )


            if let onCreateSubscription {
                for try await subscriptionEvent in onCreateSubscription {
                    await handleCreationEvent(subscriptionEvent)
                }
            }
        }
    }

    @MainActor
    func create(content: String, commentType: CommentType, imageInputs: [ImageInput] ) {
        guard threadId != nil else { return }
        guard parentId != nil else { return }

        Task {
            let htmlContent = "<p>\(content.replacingOccurrences(of: "\n", with: "<br>"))</p>"
            if let response = await GrowthDayAPI.mutate(
                request: .createComment(content: htmlContent, parentId: parentId!, threadId: threadId!, imageInputs: imageInputs, parentType: parentType,  commentType: commentType)
            ){
                createdCommentIds.insert(response.id)
                list.append(response)
            }

        }
    }
    
    @MainActor
    func delete(_ comment: CommentItem) {
        guard let index = list.firstIndex(where: { $0.id == comment.id }) else { return }
        Task {
            let response = await GrowthDayAPI.mutate(
                request: .deleteComment(id: comment.id)
            )

            list.remove(atOffsets: [index])
        }
    }

    @MainActor
    func deleteImage(_ comment: CommentItem) {
        guard let index = list.firstIndex(where: { $0.id == comment.id }) else { return }
        Task {
            if let cdnId = comment.images?[0]?.cdnId{
                await GrowthDayAPI.mutate(request: .deleteCdnImage(id: cdnId))
            }
            var updatedComment = comment
            updatedComment.images = nil
            await edit(comment: updatedComment)
        }
    }

    @MainActor
    func edit(comment: CommentItem) async {
        if let response = await GrowthDayAPI.mutate(
            request: .updateComment(id: comment.id, content: comment.content, imageInputs: comment.images )
        ) {
            if let index = list.firstIndex(where: { $0.id == comment.id }) {
                list[index].updatedAt = response.updatedAt
                list[index].content = response.content
                list[index].pinnedState = response.pinnedState
                list[index].images = response.images

            }
        }
    }
    
    @MainActor
    func like(comment: CommentItem) async -> CommentLike? {

        if let response = await GrowthDayAPI.mutate(
            request: .createCommentLike(userProfileId: selfPublicProfileId, commentId: comment.id, threadId: comment.threadId)
        ) {
            if let index = list.firstIndex(where: { $0.id == comment.id }) {
                list[index].likesCount =  (list[index].likesCount ?? 0) + 1
            }
            return response
        }
        return nil
    }

    @MainActor
    func unlike(id: String, comment: CommentItem) async {

        if let response = await GrowthDayAPI.mutate(
            request: .deleteCommentLike(id: id)
        ) {
            if let index = list.firstIndex(where: { $0.id == comment.id }) {
                list[index].likesCount = max((list[index].likesCount ?? 0) - 1, 0)
            }
        }
    }


    @MainActor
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

    func subscribeToCommentUpdateEvents() {
        guard let parentId else { return }

        if onCommentUpdateSubscriptionState != .disconnected { return }

        Task {
            onCommentUpdateSubscription = await GrowthDayAPI.subscribe(
                request: .onCommentUpdateSubscription(parentId: parentId)
            )

            if let onCommentUpdateSubscription {
                for try await subscriptionEvent in onCommentUpdateSubscription {
                    await handleCommentUpdationEvent(subscriptionEvent)
                }
            }
        }
    }

    @MainActor
    private func handleCommentUpdationEvent(_ event: GraphQLSubscriptionEvent<CommentItem>) {
        switch event {
        case .data(let result):
            switch result {
            case .success(let comment):
                if let index = list.firstIndex(where: { $0.id == comment.id }) {
                    var exitingComment = list[index]
                    exitingComment.content = comment.content
                    exitingComment.likesCount = comment.likesCount
                    exitingComment.commentsCount = comment.commentsCount
                    exitingComment.pinnedState = comment.pinnedState
                    exitingComment.updatedAt = comment.updatedAt
                    list[index] = exitingComment
                }
            default:
                break
            }
        default:
            break
        }
    }

    func subscribeToCommentDeleteEvents() {
        guard let parentId , onCommentDeleteSubscriptionState == .disconnected else { return }

        Task {
            onCommentDeleteSubscription = await GrowthDayAPI.subscribe(
                request: .onCommentDeleteSubscription(parentId: parentId)
            )

            if let onCommentDeleteSubscription {
                for try await subscriptionEvent in onCommentDeleteSubscription {
                    await handleCommentDeletionEvent(subscriptionEvent)
                }
            }
        }
    }
    
    @MainActor
    private func handleCommentDeletionEvent(_ event: GraphQLSubscriptionEvent<CommentItem>) {
        switch event {
        case .data(let result):
            switch result {
            case .success(let comment):
                if let index = list.firstIndex(where: { $0.id == comment.id }) {
                    list.remove(at: index)
                }
            case .failure(let error):
                print("Error handling deletion event: \(error)")
            }
        default:
            break
        }
    }
}
