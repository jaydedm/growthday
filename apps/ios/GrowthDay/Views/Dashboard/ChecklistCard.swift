import SwiftUI

struct ChecklistCard: View {
    @State var calendarModel = CalendarViewModel()
    @State var checklistModel = ChecklistViewModel(source: .dashboard)
    @State var snackbarModel = ChecklistSnackbarModel()
    @Environment(GrowthLoop.self) private var growthLoop
    
    var body: some View {
            VStack(alignment: .leading) {
                NavigationLink(destination: ChecklistScreen()) {
                    VStack(alignment: .leading) {
                        HStack{
                            Text("Checklist")
                                .typography(.heading5)
                                .fontWeight(.regular)
                                .foregroundStyle(.textPrimary)
                                .padding(.bottom, 1)
                            Spacer()
                        }
                        Text("Create your checklist for today")
                            .multilineTextAlignment(.leading)
                            .typography(.bodySmall)
                            .foregroundStyle(.textSecondary)
                            .padding(.bottom, 16)
                    }
                }
                ChecklistContent(isMiniView: true)
                    .onFirstAppear {
                        calendarModel.initialize()
                    }
                Spacer()
            }
            .simultaneousGesture(TapGesture().onEnded {
                growthLoop.trackTaskProgress(.checklist, status: .taskStart)
            })
            .task {
                await checklistModel.refetchIfNeeded()
            }
            .environment(checklistModel)
            .environment(calendarModel)
            .environment(snackbarModel)
            .frame(minHeight: 200)
            .padding()
            .background(.card)
            .cornerRadius(12)
            .shadow(color: .black.opacity(0.1), radius: 15, x: 0, y: 10)
            .id(DeepLinks.checklist.rawValue)
    }
}
