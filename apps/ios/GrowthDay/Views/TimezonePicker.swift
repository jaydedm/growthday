import SwiftUI

struct TimezonePicker: View {
    @Binding var selectedTimezone: String
    @State private var searchText = ""
    @FocusState private var fieldIsFocused: Bool
    
    
    var body: some View {
        VStack {
            // Search Bar
            HStack {
                Image(systemName: "magnifyingglass")
                    .foregroundStyle(.neutral800)
                
                TextField("Search", text: $searchText)
                    .disableAutocorrection(true)
                    .focused($fieldIsFocused)
                    .keyboardType(.default)
                    .submitLabel(.done)
                    .textFieldStyle(PlainTextFieldStyle())
                
                if !searchText.isEmpty {
                    Button(action: {
                        searchText = ""
                    }) {
                        Image(systemName: "xmark.circle.fill")
                            .tint(.accentColor)
                    }
                }
            }
            .padding()
            .background(
                RoundedRectangle(cornerRadius: 10)
                    .strokeBorder()
                    .foregroundStyle(fieldIsFocused ? .accent : .neutral200)
            )
            .padding()
            
            // Timezone List
            ScrollView {
                LazyVStack(spacing: 0) {
                    ForEach(filteredTimezones(), id: \.key) { key, value in
                        Button(action: {
                            selectedTimezone = key
                        }) {
                            HStack {
                                Text("(\(value.offset)) \(value.name) (\(value.code))")
                                    .typography(.body)
                                    .foregroundColor(.primary)
                                Spacer()
                                if selectedTimezone == key {
                                    Image(systemName: "checkmark")
                                        .foregroundColor(.accentColor)
                                }
                            }
                            .frame(maxWidth: .infinity)
                            .padding()
                            .background(selectedTimezone == key ? Color.neutral100 : Color.clear)
                        }
                        .buttonStyle(PlainButtonStyle())
                        
                        Divider()
                    }
                }
            }
        }
    }
    
    private func filteredTimezones() -> [(key: String, value: (offset: String, name: String, code: String))] {
        let filtered = TimezoneList.filter { key, value in
            searchText.isEmpty ||
            value.name.lowercased().contains(searchText.lowercased()) ||
            key.lowercased().contains(searchText.lowercased()) ||
            value.offset.lowercased().contains(searchText.lowercased()) ||
            value.code.lowercased().contains(searchText.lowercased())
        }
        return filtered.sorted { $0.value.name < $1.value.name }
    }
}

struct TimezonePicker_Previews: PreviewProvider {
    @State static var selectedTimezone: String = "Asia/Kolkata"

    static var previews: some View {
        Group {
            TimezonePicker(selectedTimezone: $selectedTimezone)
                .previewDisplayName("Default Preview")

            TimezonePicker(selectedTimezone: $selectedTimezone)
                .preferredColorScheme(.dark)
                .previewDisplayName("Dark Mode Preview")
        }
    }
}


let TimezoneList: [String: (offset: String, name: String, code: String)] = [
    "Pacific/Midway": ("GMT-11:00", "Midway Island, Samoa", "SST"),
    "Pacific/Honolulu": ("GMT-10:00", "Hawaii", "HST"),
    "America/Juneau": ("GMT-09:00", "Alaska", "AKST"),
    "America/Boise": ("GMT-07:00", "Mountain Time", "MST"),
    "America/Dawson": ("GMT-07:00", "Dawson, Yukon", "PST"),
    "America/Chihuahua": ("GMT-07:00", "Chihuahua, La Paz, Mazatlan", "MST"),
    "America/Phoenix": ("GMT-07:00", "Arizona", "MST"),
    "America/Chicago": ("GMT-06:00", "Central Time", "CST"),
    "America/Regina": ("GMT-06:00", "Saskatchewan", "CST"),
    "America/Mexico_City": ("GMT-06:00", "Guadalajara, Mexico City, Monterrey", "CST"),
    "America/Belize": ("GMT-06:00", "Central America", "CST"),
    "America/Detroit": ("GMT-05:00", "Eastern Time", "EST"),
    "America/Bogota": ("GMT-05:00", "Bogota, Lima, Quito", "COT"),
    "America/Caracas": ("GMT-04:00", "Caracas, La Paz", "VET"),
    "America/Santiago": ("GMT-03:00", "Santiago", "CLT"),
    "America/St_Johns": ("GMT-03:30", "Newfoundland and Labrador", "NST"),
    "America/Sao_Paulo": ("GMT-03:00", "Brasilia", "BRT"),
    "America/Tijuana": ("GMT-08:00", "Tijuana", "PST"),
    "America/Montevideo": ("GMT-03:00", "Montevideo", "UYT"),
    "America/Argentina/Buenos_Aires": ("GMT-03:00", "Buenos Aires, Georgetown", "ART"),
    "America/Godthab": ("GMT-03:00", "Greenland", "WGT"),
    "America/Los_Angeles": ("GMT-08:00", "Pacific Time", "PST"),
    "Atlantic/Azores": ("GMT-01:00", "Azores", "AZOT"),
    "Atlantic/Cape_Verde": ("GMT-01:00", "Cape Verde Islands", "CVT"),
    "GMT": ("GMT+00:00", "UTC", "GMT"),
    "Europe/London": ("GMT+00:00", "Edinburgh, London", "GMT"),
    "Europe/Dublin": ("GMT+00:00", "Dublin", "GMT"),
    "Europe/Lisbon": ("GMT+00:00", "Lisbon", "WET"),
    "Africa/Casablanca": ("GMT+00:00", "Casablanca, Monrovia", "WET"),
    "Atlantic/Canary": ("GMT+00:00", "Canary Islands", "WET"),
    "Europe/Belgrade": ("GMT+01:00", "Belgrade, Bratislava, Budapest, Ljubljana, Prague", "CET"),
    "Europe/Sarajevo": ("GMT+01:00", "Sarajevo, Skopje, Warsaw, Zagreb", "CET"),
    "Europe/Brussels": ("GMT+01:00", "Brussels, Copenhagen, Madrid, Paris", "CET"),
    "Europe/Amsterdam": ("GMT+01:00", "Amsterdam, Berlin, Bern, Rome, Stockholm, Vienna", "CET"),
    "Africa/Algiers": ("GMT+01:00", "West Central Africa", "CET"),
    "Europe/Bucharest": ("GMT+02:00", "Bucharest", "EET"),
    "Africa/Cairo": ("GMT+02:00", "Cairo", "EET"),
    "Europe/Helsinki": ("GMT+02:00", "Helsinki, Kyiv, Riga, Sofia, Tallinn, Vilnius", "EET"),
    "Europe/Athens": ("GMT+02:00", "Athens", "EET"),
    "Asia/Jerusalem": ("GMT+02:00", "Jerusalem", "IST"),
    "Africa/Harare": ("GMT+02:00", "Harare, Pretoria", "CAT"),
    "Europe/Moscow": ("GMT+03:00", "Istanbul, Minsk, Moscow, St. Petersburg, Volgograd", "MSK"),
    "Asia/Kuwait": ("GMT+03:00", "Kuwait, Riyadh", "AST"),
    "Africa/Nairobi": ("GMT+03:00", "Nairobi", "EAT"),
    "Asia/Baghdad": ("GMT+03:00", "Baghdad", "AST"),
    "Asia/Tehran": ("GMT+03:30", "Tehran", "IRST"),
    "Asia/Dubai": ("GMT+04:00", "Abu Dhabi, Muscat", "GST"),
    "Asia/Baku": ("GMT+04:00", "Baku, Tbilisi, Yerevan", "AZT"),
    "Asia/Kabul": ("GMT+04:30", "Kabul", "AFT"),
    "Asia/Yekaterinburg": ("GMT+05:00", "Ekaterinburg", "YEKT"),
    "Asia/Karachi": ("GMT+05:00", "Islamabad, Karachi, Tashkent", "PKT"),
    "Asia/Kolkata": ("GMT+05:30", "Chennai, Kolkata, Mumbai, New Delhi", "IST"),
    "Asia/Kathmandu": ("GMT+05:45", "Kathmandu", "NPT"),
    "Asia/Dhaka": ("GMT+06:00", "Astana, Dhaka", "BST"),
    "Asia/Colombo": ("GMT+05:30", "Sri Jayawardenepura", "IST"),
    "Asia/Almaty": ("GMT+06:00", "Almaty, Novosibirsk", "ALMT"),
    "Asia/Rangoon": ("GMT+06:30", "Yangon Rangoon", "MMT"),
    "Asia/Bangkok": ("GMT+07:00", "Bangkok, Hanoi, Jakarta", "ICT"),
    "Asia/Krasnoyarsk": ("GMT+07:00", "Krasnoyarsk", "KRAT"),
    "Asia/Shanghai": ("GMT+08:00", "Beijing, Chongqing, Hong Kong SAR, Urumqi", "CST"),
    "Asia/Kuala_Lumpur": ("GMT+08:00", "Kuala Lumpur, Singapore", "SGT"),
    "Asia/Taipei": ("GMT+08:00", "Taipei", "CST"),
    "Australia/Perth": ("GMT+08:00", "Perth", "AWST"),
    "Asia/Irkutsk": ("GMT+08:00", "Irkutsk, Ulaanbaatar", "IRKT"),
    "Asia/Seoul": ("GMT+09:00", "Seoul", "KST"),
    "Asia/Tokyo": ("GMT+09:00", "Osaka, Sapporo, Tokyo", "JST"),
    "Asia/Yakutsk": ("GMT+09:00", "Yakutsk", "YAKT"),
    "Australia/Darwin": ("GMT+09:30", "Darwin", "ACST"),
    "Australia/Adelaide": ("GMT+09:30", "Adelaide", "ACDT"),
    "Australia/Sydney": ("GMT+10:00", "Canberra, Melbourne, Sydney", "AEDT"),
    "Australia/Brisbane": ("GMT+10:00", "Brisbane", "AEST"),
    "Australia/Hobart": ("GMT+10:00", "Hobart", "AEDT"),
    "Asia/Vladivostok": ("GMT+10:00", "Vladivostok", "VLAT"),
    "Pacific/Guam": ("GMT+10:00", "Guam, Port Moresby", "ChST"),
    "Asia/Magadan": ("GMT+11:00", "Magadan, Solomon Islands, New Caledonia", "MAGT"),
    "Asia/Kamchatka": ("GMT+12:00", "Kamchatka, Marshall Islands", "PETT"),
    "Pacific/Fiji": ("GMT+12:00", "Fiji Islands", "FJT"),
    "Pacific/Auckland": ("GMT+13:00", "Auckland, Wellington", "NZDT"),
    "Pacific/Tongatapu": ("GMT+13:00", "Nuku'alofa", "TOT")
]

