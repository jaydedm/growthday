import SwiftUI

struct MeetupDetailsView: View {
    @Environment(MeetupViewModel.self) var viewModel
    
    var body: some View {
        HStack {
            if let meetup = viewModel.meetup{
                VStack(alignment: .leading, spacing: 8) {
                    Text(meetup.title)
                        .typography(.heading3)
                        .foregroundColor(.textPrimary)
                    
                    HStack{
                        Text(meetup.meetupFormattedTime)
                            .typography(.body)
                            .foregroundColor(meetup.dateTextColor)
                        
                        Spacer()
                        
                        Image(systemName: "calendar")
                            .foregroundColor(.textSecondary)
                            .font(.system(size: 16))
                            .fontWeight(.light)
                        
                    }
                    Divider()
                    MeetupAuthorAndJoinCount(item: meetup, showHostLabel: true, avatarSize: 30)
                        .padding(.bottom, 4)
                        .padding(.top, 12)
                    
                    Divider()
                    
                    if let description = meetup.description{
                        HStack{
                            Image(systemName: "note.text")
                                .font(.system(size: 16))
                                .foregroundColor(.textPrimary)
                            
                            Text("Agenda")
                                .typography(.heading6)
                                .foregroundColor(.textPrimary)
                        }
                        .padding(.top, 16)
                        
                        RichTextReaderView(.constant(description))
                            .padding(.bottom, 4)
                    }
                }
            }
        }
        .padding()
    }
}
