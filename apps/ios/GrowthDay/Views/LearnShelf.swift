import SwiftUI

struct LearnShelf: View {
    var items: [any Searchable]
    var title: String? = nil
    var id: String? = nil
    var showAll: Bool = true
    var height: Double = 161
    var body: some View {
        if !items.isEmpty {
            VStack(alignment: .leading) {
                HStack {
                    if let title {
                        Text(title)
                            .typography(.heading3)
                        
                        Spacer()
                    }
                    
                    
                    if showAll, let entityType = items.first?.entityType {
                        NavigationLink(value: LearnStackNavigationPath.viewAll(entityType: entityType)) {
                            Text("View All")
                        }.buttonStyle(.inline)
                    }
                }.padding([.leading, .trailing], 16)
                
                ScrollView(.horizontal, showsIndicators: false) {
                    HStack(spacing: 16) {
                        ForEach(items.indices, id: \.self) { index in
                            VStack {
                                if items[index].entityType == .challenge, let challengeItem = items[index] as? Challenge {
                                    ChallengeCard(item: challengeItem, index: index)
                                } else if items[index].entityType == .event, let eventItem = items[index] as? EventEntity {
                                    EventCard(item: eventItem, index: index, width: 286)
                                } else {
                                    LearnCard(item: items[index], index: index, parentId: id)
                                }
                            }
                        }
                    }
                }
                .contentMargins(.horizontal, 16)
                .frame(height: height)
            }
        }
    }
}
