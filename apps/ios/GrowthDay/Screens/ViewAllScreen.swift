import SwiftUI
import Amplify

struct ViewAllScreen: View {
    var entityType: EntityType
    @State var feedItems: [any Searchable] = []
    @State var pageStart: Int = 0
    @State var allItemsFetched = false
    @State var total: Int?
    let pageSize: Int = 20
    var title: String {
        switch entityType {
        case .replay:
            return "All Replays"
        case .course:
            return "All Courses"
        default:
            return ""
        }
    }
    
    func fetchEntities() async {
        if allItemsFetched { return }
        
        if let response = await GrowthDayAPI.query(request: .browseEntity(for: entityType, pageSize: pageSize, pageStart: pageStart)),
           let hits = response.hits
        {
            pageStart += response.hits!.count
            total = response.total
            
            let items: [any Searchable] = hits.compactMap {
                switch $0?._source?.entityType {
                case .replay:
                    Replay(from: ($0?._source)!)
                case .courseLesson:
                    CourseLesson(from: ($0?._source)!)
                case .course:
                    Course(from: ($0?._source)!)
                case .event:
                    EventEntity(from: ($0?._source)!)
                case .challenge:
                    Challenge(from: ($0?._source)!)
                default:
                    nil
                }
            }
        
            feedItems.append(contentsOf: items)
        }
        
        if feedItems.count == total {
            allItemsFetched = true
        }
    }
    
    var body: some View {
        ScrollView(showsIndicators: false) {
            LazyVStack(alignment: .leading) {
                ForEach(Array(feedItems.enumerated()), id: \.element.id) { index, item in
                    SearchCard(item: item)
                        .onAppear {
                            if index == feedItems.count - 2 {
                                Task {
                                    await fetchEntities()
                                }
                            }
                        }
                        .padding(.bottom, 8)
                }
            }.padding()
        }
        .onAppear(perform: { Task { await fetchEntities() }})
        .navigationTitle(title)
    }
}
