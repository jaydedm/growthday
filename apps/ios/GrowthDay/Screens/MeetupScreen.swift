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
            .padding(.bottom, 16)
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
        .edgesIgnoringSafeArea([.top, .bottom])
        .onTapGesture {
            dismissKeyboard()
        }
        .task {
            await loadMeetupData()
        }
        .onChange(of: userProfileViewModel.userProfile?.publicProfileId) {
            if userProfileViewModel.userProfile?.publicProfileId != nil && viewModel.meetup == nil {
                Task {
                    await loadMeetupData()
                }
            }
        }
        .onAppear(perform: { Task {await viewModel.refreshMeetup() }})
        .environment(viewModel)
        .track("Meetup")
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
            }.onDisappear {
                viewModel.onUpdateSubscription?.cancel()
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
