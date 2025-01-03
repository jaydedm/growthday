import SwiftUI
import Amplify

struct EventViewAllScreen: View {
    @State private var feedItems: [EventEntity] = []
    @State private var hasMoreData = true
    @State private var currentFrom = 0

    private let title = "All Workshops"
    private let pageSize = 20

    func fetchEntities() async {
        guard hasMoreData else { return }

        if let eventResults = await GrowthDayAPI.query(request: .browseEntity(for: .event, pageSize: pageSize, pageStart: currentFrom, sortField: "startTime", sortDirection: "ASC")),
           let hits = eventResults.hits {
            let newEvents = hits.compactMap { hit -> EventEntity? in
                guard hit?._source?.entityType == .event, let source = hit?._source else { return nil }
                return EventEntity(from: source)
            }

            await MainActor.run {
                feedItems.append(contentsOf: newEvents)
                hasMoreData = newEvents.count == pageSize
                if hasMoreData {
                    currentFrom += pageSize
                }
            }
        } else {
            await MainActor.run { hasMoreData = false }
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
            }
            .padding()
        }
        .onAppear {
            Task { await fetchEntities() }
        }
        .navigationTitle(title)
        .track("Event View All")
    }
}
