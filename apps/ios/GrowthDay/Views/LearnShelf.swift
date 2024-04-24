import SwiftUI

struct LearnShelf: View {
    var items: [any Playable]
    var title: String
    
    var body: some View {
        VStack(alignment: .leading) {
            Text(title)
                .typography(.heading5)
            ScrollView(.horizontal, showsIndicators: false) {
                LazyHStack(spacing: .none) {
                    ForEach(items, id: \.id) { item in
                        LearnCard(item: item)
                    }
                }
            }.frame(height: 161)
        }.padding(.bottom, 36)
    }
}
