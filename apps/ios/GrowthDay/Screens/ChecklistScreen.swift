import SwiftUI
import Foundation

struct ChecklistScreen: View {
    @State var calendarModel = CalendarViewModel()
    @Environment(\.dismiss) private var dismiss: DismissAction
    
    var body: some View {
        VStack {
            WeekView()
            ChecklistContent()
        }
        .padding(.top)
        .toolbar {
            Toolbars.checklistToolbar("Checklist", dismiss: dismiss)
        }
        .frame(
          alignment: .topLeading
        )
        .environment(calendarModel)
    }
}

struct ChecklistContent: View {
    var body: some View {
        VStack {
            Text("Checklist Content")
        }
        .frame(
            minWidth: 0,
            maxWidth: .infinity,
            minHeight: 0,
            maxHeight: .infinity
        )
    }
}
