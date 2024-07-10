import SwiftUI
import Amplify
import Kingfisher

struct NoteEntityCard: View {
    let note: Note
    let showPin: Bool
    let showChevron: Bool
    @State private var entity: NoteEntity?
    @State private var course: NoteEntity?
    @State private var isLoading: Bool = true
    @State private var image: URL?
    
    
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
                                    if note.pinned {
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
                }
            }
        }
        .frame(maxWidth: .infinity)
        .onAppear {
            fetchEntity()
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
                    if let rootSlugId = fetchedEntity.rootSlugId {
                        fetchCourse(rootSlugId: rootSlugId)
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
    
    private func fetchCourse(rootSlugId: String) {
        Task {
            if let fetchedCourse = await GrowthDayAPI.query(request: .getNoteEntity(id: rootSlugId)) {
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


