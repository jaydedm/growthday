import SwiftUI

struct DailyCallOptions: View {
    @State var isAgendaSheetPresented = false
    @State var isFeedbackModalPresented = false
    @Environment(DailyCallViewModel.self) private var model
    
    var body: some View {
        VStack(spacing: 16) {
            
            if let description = model.entity?.description ??  model.meetup?.agenda {
                agendaButton(description: description)
            }
            
            if let shareUrl = model.shareUrl {
                shareButton(shareUrl: shareUrl)
            }
            
            MeetupGuidelinesView()
            
            feedbackButton()
        }
        .padding()
    }
    
    
    @ViewBuilder
    private func shareButton(shareUrl: String) -> some View {
        ShareLink(item: URL(string: shareUrl)!,
                  preview: SharePreview(model.entity?.title ??   model.meetup?.title ?? "Meetup", image: Image("GrowthDayOrangLogo"))) {
            HStack {
                ShareIcon()
                    .stroke(.textPrimary)
                    .frame(width: 24, height: 24)
                Text("Share")
            }
            .frame(maxWidth: .infinity)
            .typography(.button)
            .foregroundStyle(.textPrimary)
            .padding()
            .background(Color(.neutral50))
            .cornerRadius(10)
        }
    }
    
    @ViewBuilder
    private func feedbackButton() -> some View {
        actionButton(title: "Feedback", systemImage: "bubble.left.fill") {
            isFeedbackModalPresented = true
        }
        .sheet(isPresented: $isFeedbackModalPresented) {
            FeedbackTabs(isFeedbackModalPresented: $isFeedbackModalPresented)
        }
    }
    
    @ViewBuilder
    private func agendaButton(description: String) -> some View {
        actionButton(title: "Agenda", systemImage: "calendar") {
            isAgendaSheetPresented = true
        }
        .sheet(isPresented: $isAgendaSheetPresented) {
            agendaSheetContent(description: description)
        }
    }
    
    @ViewBuilder
    private func agendaSheetContent(description: String) -> some View {
        VStack {
            HStack {
                Image(systemName: "note.text")
                    .font(.system(size: 16))
                    .foregroundColor(.textPrimary)
                
                Text("Agenda")
                    .typography(.subHeading1)
                    .foregroundColor(.textPrimary)
            }
            .padding()
            
            RichTextReaderView(.constant(description))
                .padding(.bottom, 4)
            
            Spacer()
        }
        .presentationDragIndicator(.visible)
        .padding()
    }
    
    
    @ViewBuilder
    private func actionButton(title: String, systemImage: String, action: @escaping () -> Void) -> some View {
        Button(action: action) {
            HStack {
                Image(systemName: systemImage)
                Text(title)
            }
            .frame(maxWidth: .infinity)
            .typography(.button)
            .foregroundStyle(.textPrimary)
            .padding()
            .background(Color(.neutral50))
            .cornerRadius(10)
        }
    }

}


