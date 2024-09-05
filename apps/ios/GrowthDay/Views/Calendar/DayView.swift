import SwiftUI
import Foundation

struct DayView: View {
    let date: Date
    let selectedDate: Date
    let handleTap: (Date) -> Void
    let currentDate = Date()
    
    var body: some View {
        ZStack {
            Rectangle()
                .fill(isCurrentDate ? .neutral50 : .clear)
                .frame(maxHeight: .infinity)
            VStack(spacing: 4) {
                Text(date.formatted(Date.FormatStyle().weekday(.short)))
                    .typography(.body)
                    .foregroundColor(dayTextColor)

                ZStack {
                    Circle()
                        .fill(bubbleColor)
                        .frame(width: 32, height: 32)

                    Text(String(Calendar.current.component(.day, from: date)))
                        .typography(.body)
                        .foregroundColor(numberColor)
                }
            }
        }
        .frame(maxHeight: .infinity)
        .disabled(isFutureDate)
        .onTapGesture {
            if (!isFutureDate) {
                handleTap(date)
            }
        }
    }
    
    private var isCurrentDate: Bool {
        Calendar.current.isDate(currentDate, inSameDayAs: date)
    }
    
    private var isSelected: Bool {
        Calendar.current.isDate(selectedDate, inSameDayAs: date)
    }
    
    private var isFutureDate: Bool {
        Calendar.current.isDateAfterToday(date)
    }
    
    private var dayTextColor: Color {
        if isSelected {
            return .accentColor
        } else if isFutureDate {
            return .textSecondary.opacity(0.5)
        } else {
            return .textPrimary
        }
    }
    
    private var bubbleColor: Color {
        isSelected ? .accentColor : .clear
    }
    
    private var numberColor: Color {
        if isSelected {
            return .backgroundSecondary
        } else if isFutureDate {
            return .textSecondary.opacity(0.5)
        } else {
            return .textPrimary
        }
    }
}
