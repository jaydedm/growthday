import SwiftUI
import Amplify
import Kingfisher

struct NoteEntityCard: View {
    let note: Note
    let showPin: Bool
    let showChevron: Bool
    let isTappable: Bool
    @State private var entity: NoteEntity?
    @State private var course: NoteEntity?
    @State private var isLoading: Bool = true
    @State private var image: URL?
    @Environment(MediaPlayerModel.self) private var player
    
    
    let entityTypeBadgeMap: [EntityType: String] = [
        .dailyfire: "DAILY FIRE",
        .replay: "EVENT",
        .courseLesson: "COURSE",
        .course: "COURSE"
    ]
    
    var body: some View {
        VStack(alignment: .leading) {
            if isLoading {
                SkeletonCardView()
            } else {
                if let entity = entity {
                    HStack {
                        if let image = image {
                            KFImage(image)
                                .resizable()
                                .placeholder {
                                    SkeletonImageView()
                                }
                                .onFailure { _ in
                                    self.image = nil
                                }
                                .scaledToFit()
                                .frame(width: 114)
                                .cornerRadius(8)
                                .padding(.trailing, 4)
                        }
                        
                        VStack(alignment: .leading) {
                            HStack {
                                Text(entityTypeBadgeMap[entity.entityType] ?? entity.entityType.rawValue)
                                    .typography(.caption)
                                    .padding(4)
                                    .foregroundColor(Color(.systemGray))
                                    .background(Color(.systemGray6))
                                    .cornerRadius(2)
                                
                                if showPin {
                                    Spacer()
                                    if note.pinnedState == .pinned {
                                        Image("unpin")
                                            .renderingMode(.template)
                                            .resizable()
                                            .frame(width: 16, height: 16)
                                    }
                                }
                            }
                            HStack(spacing: 2) {
                                Text(course?.title ?? entity.title)
                                    .typography(.subHeading1)
                                if showChevron{
                                    Image(systemName: "chevron.right")
                                    .fontWeight(.medium)}
                            }
                            .padding(.bottom, 0.5)
                            
                            if course != nil {
                                Text(entity.title)
                                    .typography(.buttonSmall).foregroundColor(.secondary)
                            }
                        }
                        Spacer()
                    }
                    .contentShape(Rectangle())
                    .modifier(TapGestureModifier(isTappable: isTappable, action: {
                        Task {
                            await onEntityTap()
                        }
                    }))
                }
            }
        }
        .frame(maxWidth: .infinity)
        .onFirstAppear {
            fetchEntity()
        }
    }
    
    private func onEntityTap() async {
        guard let entity = await GrowthDayAPI.query(request: .getEntity(id: note.entityId)) else { return }
        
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
            // do nothing in case of daily fire
            return
        case .featuredVideo:
            let featuredvideo = FeaturedVideo(from: entity)
            await featuredvideo.action(context: context)
        case .growthRec:
            let growthRecommendation = GrowthRecommendation(from: entity)
            await growthRecommendation.action(context: context)
        default:
            print("unable to play entity with type \(entity.entityType)")
        }
    }
    
    private func fetchEntity() {
        Task {
            if let fetchedEntity = await GrowthDayAPI.query(request: .getNoteEntity(id: note.entityId)) {
                DispatchQueue.main.async {
                    self.entity = fetchedEntity
                    if let image = fetchedEntity.images?.first??.url {
                        self.image = URL(string: image)
                    }
                    if let rootEntityId = fetchedEntity.rootEntityId {
                        fetchCourse(rootEntityId: rootEntityId)
                    } else {
                        self.isLoading = false
                    }
                }
            } else {
                DispatchQueue.main.async {
                    self.isLoading = false
                }
            }
        }
    }
    
    private func fetchCourse(rootEntityId: String) {
        Task {
            if let fetchedCourse = await GrowthDayAPI.query(request: .getNoteEntity(id: rootEntityId)) {
                DispatchQueue.main.async {
                    self.course = fetchedCourse
                    self.isLoading = false
                }
            } else {
                DispatchQueue.main.async {
                    self.isLoading = false
                }
            }
        }
    }
}


