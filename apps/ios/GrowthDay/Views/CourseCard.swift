import SwiftUI

struct CourseCard: View {
    var mediaItem: MediaItem

    var body: some View {
        VStack {
            if let urlString = mediaItem.images.items.first?.url, let url = URL(string: urlString) {
                ZStack {
                    AsyncImage(url: url) { phase in
                        switch phase {
                        case .success(let image):
                            image.resizable()
                                .aspectRatio(contentMode: .fill)
                        case .empty:
                            ProgressView()
                        case .failure(_):
                            EmptyView()
                        @unknown default:
                            EmptyView()
                        }
                    }
                    .frame(width: 286, height: 161)
                    .clipShape(RoundedRectangle(cornerRadius: 8))
                }
            }
        }
    }
}

#Preview {
    CourseCard(mediaItem: MediaItem(
        id: "testItem01",
        title: "Boundary Setting Masterclass",
        images: ImageResponse(
            items: [
                GDImage(url: "https://d175kkmsn0biey.cloudfront.net/Boundary_setting_812b82148b.png")
            ]
        )
    ))
}
