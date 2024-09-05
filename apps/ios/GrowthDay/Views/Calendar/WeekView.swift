import SwiftUI
import Foundation

struct WeekView: View {
    @State private var isDragging = false
    @State private var offset: CGFloat = 0
    @Environment(CalendarViewModel.self) private var calendarModel
    
    var body: some View {
        HStack(spacing: .none) {
            ForEach(calendarModel.selectedWeek?.days ?? [], id: \.self) { date in
                Spacer()
                DayView(
                    date: date,
                    selectedDate: calendarModel.selectedDate
                ) { newDate in
                    calendarModel.selectDate(date: newDate)
                }
                Spacer()
            }
        }
        .contentShape(Rectangle())
        .gesture(
            DragGesture()
                .onChanged { value in
                    if (value.translation.width < 0 && canViewNextWeek) || 
                        value.translation.width > 0 {
                        isDragging = true
                        offset = value.translation.width
                    }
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
        .onAppear {
            calendarModel.initialize()
        }
        .animation(isDragging ? .easeInOut : .none, value: offset)
        .offset(x: offset)
        .frame(height: 75)
        .background(Color(.systemGray5))
    }
    
    private var canViewNextWeek: Bool {
        guard let currentWeekStart = calendarModel.currentWeek?.weekStart else {
            return false
        }
        guard let selectedWeekStart = calendarModel.selectedWeek?.weekStart else {
            return false
        }
        return !Calendar.current.isDate(currentWeekStart, inSameDayAs: selectedWeekStart)
    }
}
