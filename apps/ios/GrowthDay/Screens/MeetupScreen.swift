import SwiftUI
import Amplify

struct MeetupScreen: View {
    var meetupId: String
    @State private var viewModel = MeetupViewModel()
    @Environment(\.dismiss) private var dismiss: DismissAction
    @Environment(UserProfileViewModel.self) var userProfileViewModel

    var body: some View {
        ZStack {
            ScrollView(showsIndicators: false) {
                meetupContentView
            }
            VStack {
                Spacer()
                MeetupBottomBar()
                    .background(.neutral50)
                    .frame(maxWidth: .infinity)
            }
        }
        .onAppear {
            UIApplication.shared.isIdleTimerDisabled = true
        }
        .onDisappear {
            UIApplication.shared.isIdleTimerDisabled = false
        }
        .sheet(isPresented: $viewModel.isOptionsModalPresented) {
            if viewModel.meetup != nil {
                MeetupOptionsSheet()
            }
        }
        .toolbar {
            Toolbars.MeetupToolBar(
                isOptionsModalPresented: $viewModel.isOptionsModalPresented,
                dismiss: dismiss
            )
        }
        .edgesIgnoringSafeArea(.top)
        .onTapGesture {
            dismissKeyboard()
        }
        .task {
            await loadMeetupData()
        }
        .environment(viewModel)
    }

    @ViewBuilder
    private var meetupContentView: some View {
        if viewModel.isLoading {
            ProgressView()
                .padding(.top, 200)
        } else {
            VStack {
                MeetupHeaderView()
                MeetupDetailsView()
                Spacer()
                    .frame(height: 96)
            }.onFirstAppear {
                viewModel.subscribeToMeetupUpdateEvents(parentId: meetupId)
            }
        }
    }

    private func loadMeetupData() async {
        guard let userProfile = userProfileViewModel.userProfile else { return }

        await viewModel.loadMeetup(
            meetupId: meetupId,
            owner: userProfile.owner,
            publicProfileId: userProfile.publicProfileId
        )

        if viewModel.meetup != nil {
            await viewModel.getMeetupRSVP()
        }
    }
}
