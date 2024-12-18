import SwiftUI
import Lottie

struct AttendingMeetupView: View {
    @Environment(AlertPopupModel.self) private var alertPopup
    var meetup: Meetup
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

                Text(meetup.title)
                    .typography(.heading5)
                    .multilineTextAlignment(.center)

                HStack(spacing: 8) {
                    Image(systemName: "calendar")
                    Text(meetup.meetupFormattedTime)
                        .typography(.body)
                }

            }

            Button(action: {
                Task{

                    if await CalendarEvent(id: meetup.id, title: meetup.title, startDate: meetup.startTime.foundationDate, endDate:  meetup.startTime.foundationDate.addingTimeInterval(TimeInterval(meetup.duration * 60.0)), description: meetup.agenda).requestCalendarAccess(){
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


            if let shareUrl = meetup.shareUrl {
                ShareLink(item: URL(string: shareUrl)!, preview: SharePreview(meetup.title, image: SwiftUI.Image("GrowthDayOrangLogo"))) {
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
