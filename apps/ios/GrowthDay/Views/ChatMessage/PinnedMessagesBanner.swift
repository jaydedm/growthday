import SwiftUI

struct PinnedMessagesBanner: View {
    var pinnedMessages: [String: ChatMessage]
    @State private var isExpanded: Bool = false

    var body: some View {
        VStack {
            bannerHeader
                .onTapGesture {
                    isExpanded.toggle()
                }
                .background(Color.dailyFireLightOrange)
                .foregroundColor(.white)

            if isExpanded {
                MessagesScrollView
                    .padding(.horizontal)
                    .background(Color.neutral100)
            }
        }
        .background(Color.neutral100)
    }

    @ViewBuilder
    private var bannerHeader: some View {
        HStack {
            Image(systemName: "pin.fill")
                .frame(width: 14, height: 14)
                .foregroundColor(.white)
                .rotationEffect(.degrees(45))
            
            Text("\(pinnedMessages.count)")
                .typography(.body)
                .foregroundColor(.white)

            Spacer()

            Text(isExpanded ? "View less" : "View pinned messages")
                .font(.subheadline)

            Spacer()

            Image(systemName: isExpanded ? "chevron.up" : "chevron.down")
                .foregroundColor(.white)
        }
        .padding(.horizontal)
        .padding(.vertical, 8)
    }

    private var MessagesScrollView: some View {
        ScrollView(showsIndicators: false) {
            VStack(alignment: .leading) {
                ForEach(
                    pinnedMessages.values
                        .sorted(by: {
                            ($0.createdAt ?? .now()) > ($1.createdAt ?? .now())
                        }),
                    id: \.id
                ) { message in
                    VStack(alignment: .leading) {
                        
                        MessageItemView(message: message)
                            .id("pinned-\(message.id)")
                            .padding(.vertical, 4)

                        Divider()
                    }
                }
            }
            .padding(.vertical)
        }
        .frame(maxHeight: 180)
    }


}
