import SwiftUI
import Amplify
import Kingfisher

struct NoteMeetupCard: View {
    let note: Note
    let showPin: Bool
    let showChevron: Bool
    let isTappable: Bool
    @State private var meetup: Meetup?
    @State private var isLoading: Bool = true
    @State private var image: URL?
    
    
    var body: some View {
        NavigationLink(destination: MeetupScreen(meetupId: note.parentId)) {
            VStack(alignment: .leading) {
                if isLoading {
                    SkeletonCardView()
                } else {
                    if let meetup = meetup {
                        HStack {
                            if let image = image {
                                KFImage(image)
                                    .resizable()
                                    .placeholder {
                                        SkeletonImageView()
                                    }
                                    .onFailure { _ in
                                        self.image = nil
                                    }
                                    .scaledToFit()
                                    .frame(width: 114)
                                    .cornerRadius(8)
                                    .padding(.trailing, 4)
                            }
                            
                            VStack(alignment: .leading) {
                                HStack {
                                    Text("MEETUP")
                                        .typography(.caption)
                                        .padding(4)
                                        .foregroundColor(Color(.systemGray))
                                        .background(Color(.systemGray6))
                                        .cornerRadius(2)
                                    
                                    if showPin {
                                        Spacer()
                                        if note.pinnedState == .pinned {
                                            Image("unpin")
                                                .renderingMode(.template)
                                                .resizable()
                                                .frame(width: 16, height: 16)
                                        }
                                    }
                                }
                                HStack(spacing: 2) {
                                    Text(meetup.title)
                                        .typography(.subHeading1)
                                        .foregroundColor(.textPrimary)
                                    if showChevron{
                                        Image(systemName: "chevron.right")
                                            .fontWeight(.medium)
                                    }
                                }
                                .padding(.bottom, 0.5)
                                
                            }
                            Spacer()
                        }
                        .contentShape(Rectangle())
                    }
                }
            }
            .frame(maxWidth: .infinity)
            .onFirstAppear {
                fetchMeetup()
            }
            
        }
    }
    
    
    private func fetchMeetup() {
        Task {
            if let meetup = await GrowthDayAPI.query(request: .getMeetup(id: note.parentId)) {
                DispatchQueue.main.async {
                    self.meetup = meetup
                    if let image =  meetup.thumbnail?.url {
                        self.image = URL(string: image)
                    }
                    self.isLoading = false
                    
                }
            } else {
                DispatchQueue.main.async {
                    self.isLoading = false
                }
            }
        }
    }
    
    
    
    
}


