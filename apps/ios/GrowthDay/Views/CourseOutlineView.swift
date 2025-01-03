import Foundation
import SwiftUI

struct CourseOutlineView: View {
    @Environment(MediaPlayerModel.self) private var player
    @Environment(MediaPlayerViewState.self) private var viewState
    @State private var courseEntity: CourseEntity? = nil
    @State private var expandedSections: [String:Bool] = [:]
    @State var commentlist = CommentListViewModel()
    
    /// Called `onAppear` to fetch the course based on the player state.
    func fetchCourse() async {
        guard let id = player.currentItem?.entityId else { return }
        let courseLesson = await GrowthDayAPI.query(request: .getCourse(id: id))
        
        guard let courseId = courseLesson?.rootEntityId else { return }
        courseEntity = await GrowthDayAPI.query(request: .getCourse(id: courseId))
    }
    
    func refreshOutline(proxy: ScrollViewProxy) {
        if let entityId = player.currentItem?.entityId {
            Task {
                if (courseEntity == nil) {
                    await fetchCourse()
                }
                expandActiveChapter(activeLessonId: entityId)
                DispatchQueue.main.asyncAfter(deadline: .now()) {
                    withAnimation(.snappy) {
                        proxy.scrollTo(entityId, anchor: .top)
                    }
                }
            }
        }
    }
    
    func isSectionExpanded(id: String) -> Binding<Bool> {
        return Binding(
            get: { self.expandedSections[id] ?? false },
            set: { self.expandedSections[id] = $0 }
        )
    }
    
    func expandActiveChapter(activeLessonId: String) {
        var chapterToExpand: String = ""
        
        courseEntity?.children?.entities.items.forEach { child in
            let chapterHasActiveLesson = child.children?.entities.items.contains(where: { $0.id == activeLessonId }) ?? false
            if chapterHasActiveLesson {
                chapterToExpand = child.id
            }
        }
        
        if !chapterToExpand.isEmpty {
            expandedSections[chapterToExpand] = true
        }
    }
    
    /// Change the currently playing lesson to the one that has been tapped.
    func handleLessonTap(_ lessonEntity: CourseEntity) {
        if let courseEntity {
            let lesson = CourseLesson(from: lessonEntity)
            let AVPlayerItems = Course(from: courseEntity).AVPlayerItems(from: lesson)
            player.add(AVPlayerItems)
        }
    }
    
    @ViewBuilder
    func buildLessonIcon(from lessonEntity: CourseEntity) -> some View {
        
        if lessonEntity.assets?.items.first?.locator == nil {
            
            let isComplete = player.progress.isCourseLessonComplete(id: lessonEntity.id)

            if isComplete {
                Image(systemName: "checkmark.circle.fill")
                    .symbolRenderingMode(.monochrome)
                    .foregroundStyle(.green)
                    .font(.system(size: 28))
            }else{
                // text media case
                ZStack {
                    // Background circle
                    Circle()
                        .fill(.blue.opacity(0.2))
                    
                    // SF Symbol in the center
                    Image(systemName: "doc.plaintext")
                        .font(.system(size: 12))
                        .foregroundColor(.blue)
                }
                .frame(width: 30, height: 30)
            }
            
        }else{
            
            let isPlaying = player.currentItem?.entityId == lessonEntity.id
            let isComplete = player.progress.isCourseLessonComplete(id: lessonEntity.id)
            
            if isPlaying {
                @State var currentProgress: Double = {
                    guard player.currentItem?.duration ?? 0 > 1 else { return 0 }
                    return player.currentPosition / player.currentItem!.duration
                }()
                
                ZStack {
                    // Background circle
                    Circle()
                        .fill(isComplete ? .green : .blue.opacity(0.2))
                    
                    if !isComplete{
                        // Progress circle
                        Circle()
                            .trim(from: 0.0, to: currentProgress)
                            .stroke(Color.blue, style: StrokeStyle(lineWidth: 1, lineCap: .round))
                            .rotationEffect(.degrees(-90))
                    }
                    
                    // SF Symbol in the center
                    Image(systemName: "pause.fill")
                        .font(.system(size: 12))
                        .foregroundColor(isComplete ? .white : .blue)
                }
                .frame(width: 30, height: 30)
            }
            
            if !isPlaying && !isComplete {
                let currentProgress = player.progress.forCourseLesson(id: lessonEntity.id)
                ZStack {
                    // Background circle
                    Circle()
                        .fill(.blue.opacity(0.2))
                    
                    // Progress stroke
                    Circle()
                        .trim(from: 0.0, to: currentProgress)
                        .stroke(Color.blue, style: StrokeStyle(lineWidth: 1, lineCap: .round))
                        .rotationEffect(.degrees(-90))
                    
                    // SF Symbol in the center
                    Image(systemName: "play.fill")
                        .font(.system(size: 12))
                        .foregroundColor(.blue)
                }
                .frame(width: 30, height: 30)
            }
            
            if !isPlaying && isComplete {
                Image(systemName: "checkmark.circle.fill")
                    .symbolRenderingMode(.monochrome)
                    .foregroundStyle(.green)
                    .font(.system(size: 28))
            }
        }
    }
    
    @ViewBuilder
    func buildLesson(from lessonEntity: CourseEntity) -> some View {
        let isPlaying = player.currentItem?.entityId == lessonEntity.id
        let fontColor = isPlaying ? Color.blue : Color.textPrimary
        HStack {
            buildLessonIcon(from: lessonEntity)
                .padding(.trailing, 12)
            Text(lessonEntity.title)
                .typography(.bodySmall)
                .foregroundStyle(fontColor)
            Spacer()
        }
        .id(lessonEntity.id)
        .padding([.leading, .trailing], 16)
        .padding(.bottom, 24)
        .onTapGesture { handleLessonTap(lessonEntity) }
    }
    
    @ViewBuilder
    func buildChapter(from chapterEntity: CourseEntity) -> some View {
        if let sortedLessons = chapterEntity.children?.entities.items.sorted(by: { $0.order < $1.order }) {
            Section(
                isExpanded: isSectionExpanded(id: chapterEntity.id),
                content: {
                    ForEach(sortedLessons, id: \.id) { lessonEntity in
                        buildLesson(from: lessonEntity)
                    }
                },
                header: {
                    HStack {
                        Text(chapterEntity.title)
                            .typography(.heading5)
                            .foregroundStyle(.textPrimary)
                        Spacer()
                        Image(systemName: isSectionExpanded(id: chapterEntity.id).wrappedValue ? "chevron.down" : "chevron.right")
                            .fontWeight(.thin)
                            .foregroundStyle(.blue)
                    }
                    .padding([.leading, .trailing], 16)
                    .padding([.top, .bottom], 12)
                }
            )
            .id(chapterEntity.id)
            .onTapGesture {
                withAnimation(.spring) {
                    expandedSections[chapterEntity.id] = !(expandedSections[chapterEntity.id] ?? false)
                }
            }
        }
    }
    
    var body: some View {
        ScrollViewReader { proxy in
            CourseCertificateView()
            ScrollView {
                if let sortedChaptersAndLessons = courseEntity?.children?.entities.items.sorted(by: { $0.order < $1.order }) {
                    ForEach(sortedChaptersAndLessons, id: \.id) { entity in
                        switch entity.entityType {
                        case .courseChapter:
                            buildChapter(from: entity)
                        default:
                            buildLesson(from: entity)
                        }
                    }
                }
            }
            .scrollDismissesKeyboard(.immediately)
            .presentationDetents([.height(viewState.detailsViewHeight)])
            .interactiveDismissDisabled()
            .contentMargins(.vertical, 16)
            .presentationBackgroundInteraction(.enabled(upThrough: .height(viewState.detailsViewHeight)))
            .onAppear { refreshOutline(proxy: proxy) }
            .onChange(of: player.currentItem?.entityId, perform: {_ in refreshOutline(proxy: proxy) })
            .listStyle(.plain)
        }
    }
}
