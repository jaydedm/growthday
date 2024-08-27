import SwiftUI
import Foundation

struct WeekView: View {
    @State private var isDragging = false
    @State private var offset: CGFloat = 0
    @Environment(CalendarViewModel.self) private var calendarModel
    
    var body: some View {
        GeometryReader { geometry in
            HStack(spacing: 0) {
                ForEach(calendarModel.currentWeek?.days ?? [], id: \.self) { date in
                    DayView(
                        date: date,
                        selectedDate: calendarModel.selectedDate
                    ) { newDate in
                        calendarModel.selectDate(date: newDate)
                    }
                    .frame(width: geometry.size.width / 7)
                }
            }
            .contentShape(Rectangle())
            .gesture(
                DragGesture()
                    .onChanged { value in
                        isDragging = true
                        offset = value.translation.width
                    }
                    .onEnded { value in
                        if offset > 50 {
                            calendarModel.showPreviousWeek()
                        } else if offset < -50 {
                            calendarModel.showNextWeek()
                        }
                        offset = 0
                        isDragging = false
                    }
            )
        }
        .onAppear {
            calendarModel.initialize()
        }
        .animation(isDragging ? .easeInOut : .none, value: offset)
        .offset(x: offset)
        .frame(height: 75)
        .background(Color(.systemGray6))
    }
}
