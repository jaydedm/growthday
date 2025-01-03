import SwiftUI
import Foundation
import Lottie

struct ChecklistScreen: View {
    @State var calendarModel = CalendarViewModel()
    @State var checklistModel = ChecklistViewModel(source: .listView)
    @State var snackbarModel = ChecklistSnackbarModel()
    @Environment(\.dismiss) private var dismiss: DismissAction
    
    var body: some View {
        @Bindable var checklistModelBinding = checklistModel
        VStack {
            WeekView()
            ChecklistContent(isMiniView: false)
        }
        .padding(.top)
        .toolbar {
            Toolbars.checklistToolbar("Checklist", month: calendarModel.selectedWeek?.weekStart.formattedAsMMMYYYY() ?? "", dismiss: dismiss)
        }
        .frame(
          alignment: .topLeading
        )
        .environment(checklistModel)
        .environment(calendarModel)
        .environment(snackbarModel)
        .popup(isPresented: Binding(
            get: { snackbarModel.title != nil },
            set: { _ in snackbarModel.title = nil}
        )) {
            ChecklistSnackbar(title: snackbarModel.title)
        } customize: {
            $0.autohideIn(3)
                .type(.floater(verticalPadding: 20, useSafeAreaInset: true))
                .position(.bottom)
        }
        .task {
            await checklistModel.refetchIfNeeded()
        }
        .sheet(
            isPresented: $checklistModelBinding.isCelebrationPresented,
            onDismiss: { checklistModel.isCelebrationPresented = false }
        ) {
          CelebrationSheet
        }
        .track("Checklist")
    }
    
    @ViewBuilder
    private var CelebrationSheet: some View {
        VStack {
            VStack {
                LottieView(animation: .named("checkCelebration"))
                    .playing(loopMode: .playOnce)
            }
            .frame(height: 190)
            
            Text("Great Job!")
                .typography(.heading2)
                .padding()
            
            Text("You made great progress today!")
                .typography(.subHeading1)
                .padding()
            
            Button(
                action: { checklistModel.isCelebrationPresented = false }
            ) {
                Text("Continue")
                    .typography(.button)
            }
            .buttonStyle(.primary)
            .frame(maxWidth: 200)
            .padding()
        }
        .presentationDetents([.medium])
        .presentationDragIndicator(.visible)
    }
}
