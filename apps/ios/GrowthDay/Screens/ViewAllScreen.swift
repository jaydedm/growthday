import SwiftUI
import Amplify

struct ViewAllScreen: View {
    var entityType: EntityType
    @State var feedItems: [any Searchable] = []
    @State var nextToken: String? = nil
    @State var allItemsFetched = false
    var total: Int?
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
        
        let response = await GrowthDayAPI.query(request: .listEntitiesByEntityTypeAndPublishAt(entityType: entityType, nextToken: nextToken))
        response?.items.forEach {item in
            switch item.entityType {
            case .course:
                feedItems.append(Course(from: item))
            case .replay:
                feedItems.append(Replay(from: item))
            default:
                return
            }
        }
        
        if response?.nextToken == nil {
            allItemsFetched = true
        } else {
            nextToken = response?.nextToken
        }
    }
    
    var body: some View {
        ScrollView(showsIndicators: false) {
            LazyVStack(alignment: .leading) {
                ForEach(Array(feedItems.enumerated()), id: \.element.slugId) { index, item in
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
