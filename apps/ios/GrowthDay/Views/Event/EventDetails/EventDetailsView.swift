import SwiftUI

struct EventDetailsView: View {
    @Environment(EventViewModel.self) var viewModel
    @Environment(AlertPopupModel.self) private var alertPopup
    @State private var webViewHeight: CGFloat = 0.0

    var body: some View {
        HStack {
            if let event = viewModel.event{
                VStack(alignment: .leading, spacing: 8) {
                    Text(event.title)
                            .typography(.heading3)
                            .foregroundColor(.textPrimary)
                    HStack{
                        if event.liveState == .live{
                            Text("Live")
                                .typography(.caption)
                                .foregroundStyle(.white)
                                .padding(.horizontal, 6)
                                .padding(.vertical, 2)
                                .background(.red)

                        }

                        if event.liveState == .upcoming{
                            Text(event.formattedTime)
                                .typography(.body)
                                .foregroundColor(event.dateTextColor)

                            Spacer()
                            if let startTime = event.startTime, let duration = event.duration{
                                
                                Image(systemName: "calendar")
                                    .foregroundColor(.textSecondary)
                                    .font(.system(size: 16))
                                    .fontWeight(.light)
                                    .onTapGesture {
                                        Task{
                                        if await CalendarEvent(id: event.id, title: event.title, startDate: startTime.foundationDate, endDate: startTime.foundationDate.addingTimeInterval(TimeInterval(duration * 60.0)), description: event.description ?? "" ).requestCalendarAccess(){
                                            alertPopup.message = "Event Added"
                                        }else{
                                            alertPopup.message = "Enable calendar access in Settings."
                                        }
                                        }
                                    }
                            }
                        }

                    }


                    Divider()

                    if  let description  = event.description {
                        HStack{
                            Image(systemName: "note.text")
                                .font(.system(size: 16))
                                .foregroundColor(.textPrimary)

                            Text("Overview")
                                .typography(.heading6)
                                .foregroundColor(.textPrimary)
                        }
                        .padding(.top, 16)
                        HTMLTextView(.constant(description), contentHeight: $webViewHeight)
                            .frame(height: webViewHeight)
                            .padding(.bottom, 4)
                    }
                }
            }
        }
        .padding()
    }
}
