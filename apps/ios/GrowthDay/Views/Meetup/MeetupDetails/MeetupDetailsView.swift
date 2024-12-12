import SwiftUI

struct MeetupDetailsView: View {
    @Environment(MeetupViewModel.self) var viewModel
    @Environment(AlertPopupModel.self) private var alertPopup
    @State private var webViewHeight: CGFloat = 0.0

    var body: some View {
        HStack {
            if let meetup = viewModel.meetup{
                VStack(alignment: .leading, spacing: 8) {
                    Text(meetup.title)
                            .typography(.heading3)
                            .foregroundColor(.textPrimary)
                    HStack{
                        if meetup.liveState == .live{
                            Text("Live")
                                .typography(.caption)
                                .foregroundStyle(.white)
                                .padding(.horizontal, 6)
                                .padding(.vertical, 2)
                                .background(.red)

                        }

                        Text(meetup.meetupFormattedTime)
                            .typography(.body)
                            .foregroundColor(meetup.dateTextColor)

                        Spacer()

                        Image(systemName: "calendar")
                            .foregroundColor(.textSecondary)
                            .font(.system(size: 16))
                            .fontWeight(.light)
                            .onTapGesture {
                                Task{
                                    if await CalendarEvent(id: meetup.id, title: meetup.title, startDate: meetup.startTime.foundationDate, endDate:  meetup.startTime.foundationDate.addingTimeInterval(TimeInterval(meetup.duration * 60.0)), description: meetup.agenda).requestCalendarAccess(){
                                        alertPopup.message = "Event Added"
                                    }else{
                                        alertPopup.message = "Enable calendar access in Settings."
                                    }
                                }
                            }

                    }


                    Divider()
                    MeetupAuthorAndJoinCount(item: meetup, showHostLabel: true, avatarSize: 30)
                        .padding(.bottom, 4)
                        .padding(.top, 12)

                    Divider()

                    if  !meetup.agenda.isEmpty {
                        HStack{
                            Image(systemName: "note.text")
                                .font(.system(size: 16))
                                .foregroundColor(.textPrimary)

                            Text("Agenda")
                                .typography(.heading6)
                                .foregroundColor(.textPrimary)
                        }
                        .padding(.top, 16)
                   
                        HTMLTextView(.constant(meetup.agenda), contentHeight: $webViewHeight)
                             .frame(height: webViewHeight)
                            .padding(.bottom, 4)
                    }
                }
            }
        }
        .padding()
    }
}
