import SwiftUI
import Amplify

struct EventScreen: View {
    var eventId: String
    @State private var viewModel = EventViewModel()
    @Environment(\.dismiss) private var dismiss: DismissAction
    @Environment(UserProfileViewModel.self) var userProfileViewModel

    var body: some View {
        ZStack {
            if let event = viewModel.event {
                ScrollView(showsIndicators: false) {
                    eventContentView
                }
                VStack {
                    Spacer()
                    EventBottomBar()
                        .frame(maxWidth: .infinity)
                }.onAppear {
                    if let redirectId =  event.redirectId, event.liveState == .redirect {
                        processEventRedirection(redirectId: redirectId)
                    }
                }
                .padding(.bottom, 16)
            }
        }
        .sheet(isPresented: $viewModel.isOptionsModalPresented) {
            if viewModel.event != nil && viewModel.eventRSPV != nil {
                EventOptionsSheet()
            }
        }
        .toolbar {
            Toolbars.EventToolBar(
                isMoreOptionVisible: viewModel.eventRSPV != nil,
                isOptionsModalPresented: $viewModel.isOptionsModalPresented,
                dismiss: dismiss
            )
        }
        .edgesIgnoringSafeArea([.top, .bottom])
        .onTapGesture {
            dismissKeyboard()
        }
        .task {
            await loadEventData()
        }
        .onChange(of: userProfileViewModel.userProfile?.publicProfileId) {
            if userProfileViewModel.userProfile?.publicProfileId != nil && viewModel.event == nil {
                Task {
                    await loadEventData()
                }
            }
        }
        .track("Event")
        .environment(viewModel)
    }

    @ViewBuilder
    private var eventContentView: some View {
        if viewModel.isLoading {
            ProgressView()
                .padding(.top, 200)
        } else {
            VStack {
                EventHeaderView()
                EventDetailsView()
                Spacer()
                    .frame(height: 96)
            }.onFirstAppear {
                viewModel.subscribeToEventUpdateEvents(parentId: eventId)
            }.onDisappear {
                viewModel.onUpdateSubscription?.cancel()
            }
        }
    }

    private func loadEventData() async {
        guard let userProfile = userProfileViewModel.userProfile else { return }

        await viewModel.loadEvent(
            eventId: eventId,
            owner: userProfile.owner,
            publicProfileId: userProfile.publicProfileId
        )

        if viewModel.event != nil {
            await viewModel.getEventRsvp()
        }
    }

    private func processEventRedirection(redirectId: String) {
        if let url = URL(string: "\(ShareUrls.app_scheme_url)entity/\(redirectId)") {
               if UIApplication.shared.canOpenURL(url) {
                   UIApplication.shared.open(url, options: [:], completionHandler: nil)
               } else {
                   print("Invalid or unsupported URL")
               }
           }
       }
}
