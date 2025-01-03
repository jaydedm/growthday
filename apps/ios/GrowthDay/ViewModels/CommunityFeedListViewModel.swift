import SwiftUI
import Amplify

@Observable
class CommunityFeedListViewModel {
    var communityItem: [CommunityItem] = []
    var isLoading: Bool = true
    var isLoadingMore: Bool = false
    var query: String = ""
    var owner: String? = nil
    var isNavigating: Bool = false

    @ObservationIgnored
    private var limit: Int = 10
    @ObservationIgnored
    var isFetching: Bool = false
    @ObservationIgnored
    var hasMoreData: Bool = true
    @ObservationIgnored
    private var nextToken: String? = nil
    var selfPublicProfileId = ""
    
    @ObservationIgnored
    private var currentTask: Task<Void, Never>? = nil
    
    private func resetState() {
        communityItem = []
        hasMoreData = true
        isLoading = true
        nextToken = nil
    }
    
    func search(selfPublicProfileId: String) async {
        self.selfPublicProfileId = selfPublicProfileId
        resetState()
        await loadCommunityItems()
    }
    
    func loadCommunityItems() async {
        guard !isFetching, hasMoreData else { return }

        // Cancel any existing task before starting a new one
        currentTask?.cancel()

        currentTask = Task {
            await MainActor.run {
                isFetching = true
                isLoadingMore = true
            }
            defer {
                Task { @MainActor in
                    isFetching = false
                    isLoadingMore = false
                }
            }

            guard let response = await GrowthDayAPI.query(
                request: .listCommunityFeedType(
                    feedType: .latest,
                    limit: limit,
                    nextToken: nextToken
                )
            ) else {
                print("Error: Failed to fetch community feed.")
                await MainActor.run {
                    self.hasMoreData = false
                }
                return
            }

            if let items = response.items {
                let validItems = items.compactMap { $0 }
                await MainActor.run {
                    communityItem.append(contentsOf: validItems)
                }
            }

            await MainActor.run {
                self.nextToken = response.nextToken
                self.hasMoreData = nextToken != nil
                self.isLoading = false
            }
        }
    }
    
    func cancelCurrentTask() {
        currentTask?.cancel()
        currentTask = nil
    }
    
    func like(item: CommunityItem) async -> CommentLike? {
        
        if let response = await GrowthDayAPI.mutate(
            request: .createCommentLike(userProfileId: selfPublicProfileId, commentId: item.id, threadId: item.parentId ?? item.id)
        ) {
            if let index = communityItem.firstIndex(where: { $0.id == item.id }) {
                communityItem[index].likesCount =  (communityItem[index].likesCount ?? 0) + 1
            }
            return response
        }
        return nil
    }
    
    
    func unlike(id: String, item: CommunityItem) async {
        
        if let response = await GrowthDayAPI.mutate(
            request: .deleteCommentLike(id: id)
        ) {
            if let index = communityItem.firstIndex(where: { $0.id == item.id }) {
                communityItem[index].likesCount = max((communityItem[index].likesCount ?? 0) - 1, 0)
            }
        }
    }
    
    
    func deleteCommentImage(item: CommunityItem) async {
        guard communityItem.firstIndex(where: { $0.commentId == item.commentId }) != nil else { return }
        
        if let cdnId = item.images?[0]?.cdnId{
            await GrowthDayAPI.mutate(request: .deleteCdnImage(id: cdnId))
        }
        var updatedItem = item
        updatedItem.images = nil
        await editComment(item: updatedItem)
        
    }
    
    func editComment(item: CommunityItem) async {
        if let response = await GrowthDayAPI.mutate(
            request: .updateComment(id: item.commentId, content: item.content ?? "", imageInputs: item.images )
        ) {
            if let index = communityItem.firstIndex(where: { $0.commentId == item.commentId }) {
                communityItem[index].content = response.content
                communityItem[index].images = response.images
                
            }
        }
    }
    
    func deleteComment(id: String) async {
        guard let index = communityItem.firstIndex(where: { $0.commentId == id }) else { return }
        
        let response = await GrowthDayAPI.mutate(
            request: .deleteComment(id: id)
        )
        
        communityItem.remove(atOffsets: [index])
    }
    
    func navigateToEntity(entityId: String?, player: MediaPlayerModel) async {
        guard let entityId else { return }
        
        guard let entity = await GrowthDayAPI.query(request: .getEntity(id: entityId)) else { return }
        await MainActor.run {
            isNavigating = true
        }
        let context = SearchContext(player: player)
        
        switch entity.entityType {
        case .replay:
            let replay = Replay(from: entity)
            await replay.action(context: context)
        case .courseLesson:
            let lesson = CourseLesson(from: entity)
            await lesson.action(context: context)
        case .course:
            let course = Course(from: entity)
            await course.action(context: context)
        case .dailyfire:
            if let dashboardCard = await GrowthDayAPI.query(request: .getDashboardCard()),
               let dailyFireCard = dashboardCard.children?.elements
                   .compactMap(DashboardCardItemModel.init)
                   .first(where: { $0.order == GrowthLoopStep.dailyFire.order }),
               let id = dailyFireCard.entityId,
               let dailyFire = await GrowthDayAPI.query(request: .getDailyFire(id: id)) {
                
                await dailyFire.action(context: context)
                DispatchQueue.main.asyncAfter(deadline: .now() + 1.0) {
                   player.mode = .portrait
                }
              
            }else{
                if let url = URL(string: "\(ShareUrls.app_scheme_url)dailyfire"), await UIApplication.shared.canOpenURL(url) {
                    await UIApplication.shared.open(url, options: [:], completionHandler: nil)
                }
            }
        case .featuredVideo:
            let featuredvideo = FeaturedVideo(from: entity)
            await featuredvideo.action(context: context)
        case .challenge:
            if let url = URL(string: "\(ShareUrls.app_scheme_url)learn/challenges/\(entityId)"), await UIApplication.shared.canOpenURL(url) {
                await UIApplication.shared.open(url, options: [:], completionHandler: nil)
        }
        case .growthRec:
            let growthRecommendation = GrowthRecommendation(from: entity)
            await growthRecommendation.action(context: context)
        default:
            print("unable to play entity with type \(entity.entityType)")
        }
        await MainActor.run {
            isNavigating = false
        }
    }
    
}


extension CommunityItem: Identifiable{
    public var id:  String  {self.commentId}
}

extension CommunityItem: Equatable {
    public static func == (lhs: CommunityItem, rhs: CommunityItem) -> Bool {
        return lhs.commentId == rhs.commentId &&
        lhs.commentsCount == rhs.commentsCount &&
        lhs.likesCount == rhs.likesCount &&
        lhs.images?.count == rhs.images?.count &&
        lhs.content == rhs.content
    }
}

