import SwiftUI

struct LearnShelf: View {
    var items: [any Searchable]
    var title: String? = nil
    var id: String? = nil
    var showAll: Bool = true
    var height: Double = 161
    var tag: LearnShelfTag  = .none
    @State var canOpen: Bool = false
    @State var isShowingUltraUpsell: Bool = false
    
    var body: some View {
        VStack {
            if !items.isEmpty && (tag != .chpc || canOpen) {
                VStack(alignment: .leading) {
                    HStack {
                        if let title {
                            Text(title)
                                .typography(.heading3)
                            
                            Spacer()
                        }
                        if showAll, let entityType = items.first?.entityType {
                            NavigationLink(value: LearnStackNavigationPath.viewAll(entityType: entityType, tag: tag)) {
                                Text("View All")
                            }.buttonStyle(.inline)
                        }
                    }.padding([.leading, .trailing], 16)
                    
                    ScrollView(.horizontal, showsIndicators: false) {
                        LazyHStack(spacing: 16) {
                            ForEach(items.indices, id: \.self) { index in
                                VStack {
                                    if items[index].entityType == .challenge, let challengeItem = items[index] as? Challenge {
                                        ChallengeCard(item: challengeItem, index: index)
                                    } else if items[index].entityType == .event, let eventItem = items[index] as? EventEntity {
                                        EventCard(item: eventItem, index: index, width: 286)
                                    } else {
                                        LearnCard(item: items[index], index: index, parentId: id)
                                            .disabled(!canOpen)
                                    }
                                }
                                .sheet(isPresented: $isShowingUltraUpsell) {
                                    UltraUpsellView()
                                }
                                .simultaneousGesture(TapGesture().onEnded {
                                    if !canOpen && tag == .ultra {
                                        isShowingUltraUpsell = true
                                    }
                                })
                            }
                        }
                    }
                    .contentMargins(.horizontal, 16)
                    .frame(height: height)
                }
        }
        }
        .onFirstAppear {
            Task {
                if tag == .ultra {
                    canOpen = await RevenueCatService.hasValidEntitlement([.ultra])
                } else if tag == .chpc {
                    canOpen = await RevenueCatService.hasValidEntitlement([.chpcNew, .chpcActive])
                } else {
                    canOpen = true
                }
            }
        }
    }
}



public enum LearnShelfTag: String {
  case masterclass = "masterclass"
  case chpc = "chpc"
  case ultra = "ultra"
  case none = "none"
}
