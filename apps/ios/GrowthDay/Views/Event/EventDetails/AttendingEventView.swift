import SwiftUI
import Lottie

struct AttendingEventView: View {
    @Environment(AlertPopupModel.self) private var alertPopup
    var event: EventEntity
    var onClose: (() -> Void)? = nil

    var body: some View {
        VStack(spacing: 16) {
            VStack {
                LottieView(animation: .named("checkCelebration"))
                    .playing(loopMode: .playOnce)
            }
            .frame(height: 190)
            .padding()

            VStack(spacing: 8) {
                Text("You are attending")
                    .typography(.body)
                    .foregroundColor(.textSecondary)

                Text(event.title)
                    .typography(.heading5)
                    .multilineTextAlignment(.center)

                HStack(spacing: 8) {
                    Image(systemName: "calendar")
                    Text(event.formattedTime)
                        .typography(.body)
                }

            }

            if let startTime = event.startTime, let duration = event.duration{
                Button(action: {
                    Task{

                        if await CalendarEvent(id: event.id, title: event.title, startDate: startTime.foundationDate, endDate: startTime.foundationDate.addingTimeInterval(TimeInterval(duration * 60.0)), description: event.description ?? "" ).requestCalendarAccess(){
                            alertPopup.message = "Event Added"
                            onClose?()
                        }else{
                            alertPopup.message = "Enable calendar access in Settings."
                        }
                    }
                }) {
                    HStack {
                        Image(systemName: "calendar.badge.plus")
                        Text("Add to calendar")
                    }
                }
                .buttonStyle(.primary)


            }
            if let shareUrl = event.shareUrl {
                ShareLink(item: URL(string: shareUrl)!, preview: SharePreview(event.title, image: SwiftUI.Image("GrowthDayOrangLogo"))) {
                    HStack {
                        Image(systemName: "person.crop.circle.badge.plus")
                        Text("Invite more friends")
                    }
                    .typography(.body)
                    .frame(maxWidth: .infinity)
                    .padding([.leading, .trailing], 24)
                    .padding([.top, .bottom], 12)
                    .clipShape(RoundedRectangle(cornerRadius: 50))
                    .foregroundStyle(.tint)
                    .background(
                        RoundedRectangle(cornerRadius: 50)
                            .stroke(.tint, lineWidth: 1)
                    )
                }


            }
            Spacer()
        }
        .padding()
    }
}
