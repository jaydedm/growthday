import SwiftUI
import BrazeKit
import Kingfisher

struct BrazeShelf: View {
    @State var cards: [Braze.ContentCard]? = nil
    
    var body: some View {
        ScrollView(.horizontal, showsIndicators: false) {
            if let cards {
                HStack(spacing: 16) {                    
                    ForEach(cards, id: \.id) { card in
                        if let url = card.imageURL {
                            KFImage(url)
                                .resizable()
                                .frame(width: 234, height: 132)
                                .clipShape(RoundedRectangle(cornerRadius: 8))
                                .onTapGesture {
                                    if let clickAction = card.clickAction {
                                        card.context?.processClickAction(clickAction)
                                    }
                                }
                        }
                    }
                    
                    Spacer(minLength: 16)
                }
            }
        }
        .contentMargins(.horizontal, 16)
        .frame(width: UIScreen.main.bounds.width)
        .task(getCards)
    }
    
    private func getCards() async {
        if let contentCards = BrazeService.cards(for: .recommended) {
            cards = contentCards
        }
    }
}
