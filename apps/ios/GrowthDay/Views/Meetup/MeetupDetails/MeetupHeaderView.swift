import SwiftUI
import Kingfisher

struct MeetupHeaderView: View {
    @Environment(MeetupViewModel.self) var viewModel
    
    var body: some View {
        VStack(alignment: .center) {
            ZStack {
                meetupImageView
                VStack(alignment: .leading) {
                    Spacer()
                    if viewModel.isHost ?? false {
                        meetupHostBadgeView
                    }
                    if viewModel.meetupRSPV != nil {
                        meetupRSVPBadgeView
                    }
                    if viewModel.meetup?.entityLiveState == .ended {
                        meetupEndedBannerView
                    }
                }
                
            }
        }
    }
    
    @ViewBuilder
    private var meetupImageView: some View {
        if let url = viewModel.meetup?.images?.first??.url, let imageURL = URL(string: url) {
            KFImage(imageURL)
                .resizable()
                .frame(width: UIScreen.main.bounds.width, height: 220)
        } else {
            Image("UserProfileCover")
                .resizable()
                .scaledToFill()
                .frame(width: UIScreen.main.bounds.width, height: 220)
                .clipped()
        }
    }
    
    @ViewBuilder
    private var meetupHostBadgeView: some View {
        HStack {
            HStack(spacing: 8) {
                Image(systemName: "person.fill")
                    .foregroundColor(.white)
                    .frame(width: 20, height: 20)
                    .background(Circle().fill(Color.dailyFireLightOrange))
                Text("Host")
                    .foregroundColor(.textPrimary)
                    .typography(.body)
            }
            .padding(.horizontal, 10)
            .padding(.vertical, 6)
            .background(
                Capsule()
                    .fill(Color.neutral50)
            )
            Spacer()
        }
        .padding(.leading, 8)
        .padding(.bottom, 6)
    }
    
    @ViewBuilder
    private var meetupRSVPBadgeView: some View {
        HStack {
            HStack(spacing: 8) {
                Image(systemName: "checkmark.circle.fill")
                    .foregroundStyle(Color.green)
                    .frame(width: 20, height: 20)
                Text("Going")
                    .foregroundColor(.textPrimary)
                    .typography(.body)
            }
            .padding(.horizontal, 10)
            .padding(.vertical, 6)
            .background(
                Capsule()
                    .fill(Color.neutral50)
            )
            Spacer()
        }
        .padding(.leading, 8)
        .padding(.bottom, 6)
    }
    
    @ViewBuilder
    private var meetupEndedBannerView: some View {
        HStack {
            Spacer()
            Text("The meetup has ended")
                .typography(.body)
                .italic()
                .foregroundStyle(.white)
                .padding(2)
            Spacer()
        }
        .background(.gray)
        .frame(width: UIScreen.main.bounds.width)
    }
}
