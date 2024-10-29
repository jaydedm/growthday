    import SwiftUI
import Amplify

struct EventViewAllScreen: View {
    @State var feedItems: [EventEntity] = []
    @State var nextToken: String? = nil
    @State var isPaginationComplete = false
    var total: Int?
    var title = "All Workshops"
    
    func fetchEntities() async {
        if isPaginationComplete { return }
        
        let response = await GrowthDayAPI.query(request: .listEntitiesByEntityTypeAndPublishAt(entityType:.event, nextToken: nextToken))
        response?.items.forEach {item in
            switch item.entityType {
            case .event:
                feedItems.append(EventEntity(from: item))
            default:
                return
            }
        }
        
        if response?.nextToken == nil {
            isPaginationComplete = true
        } else {
            nextToken = response?.nextToken
        }
    }
    
    var body: some View {
        ScrollView(showsIndicators: false) {
            LazyVStack(alignment: .center) {
                ForEach(Array(feedItems.enumerated()), id: \.element.id) { index, item in
                    EventCard(item: item)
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
