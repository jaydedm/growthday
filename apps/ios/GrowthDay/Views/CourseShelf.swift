import SwiftUI

struct CourseShelf: View {
    var items: [MediaItem]
    var title: String
    
    var body: some View {
        VStack(alignment: .leading) {
            Text(title)
                .typography(.heading5)
            ScrollView(.horizontal, showsIndicators: false) {
                LazyHStack(spacing: .none) {
                    ForEach(items) { item in
                        CourseCard(mediaItem: item)
                    }
                }
            }.frame(height: 161)
        }.padding(.bottom, 36)
    }
}

#Preview {
    CourseShelf(items: [
        MediaItem(
            id: "testItem01",
            title: "Boundary Setting Masterclass",
            images: ImageResponse(
                items: [
                    GDImage(url: "https://d175kkmsn0biey.cloudfront.net/Boundary_setting_812b82148b.png")
                ]
            ),
            playbackContents: PlaybackContentsResponse(
                items: [PlaybackContent()]
            )
        ),
        MediaItem(
            id: "testItem02",
            title: "Boundary Setting Masterclass",
            images: ImageResponse(
                items: [
                    GDImage(url: "https://d175kkmsn0biey.cloudfront.net/Boundary_setting_812b82148b.png")
                ]
            ),
            playbackContents: PlaybackContentsResponse(
                items: [PlaybackContent()]
            )
        ),
        MediaItem(
            id: "testItem03",
            title: "Boundary Setting Masterclass",
            images: ImageResponse(
                items: [
                    GDImage(url: "https://d175kkmsn0biey.cloudfront.net/Boundary_setting_812b82148b.png")
                ]
            ),
            playbackContents: PlaybackContentsResponse(
                items: [PlaybackContent()]
            )
        )
    ], title: "Courses")
}
