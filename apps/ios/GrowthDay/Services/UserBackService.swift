import SwiftUI
import Statsig

struct UserBackService {
    private static let contentTypeHeader = "application/x-www-form-urlencoded;charset=UTF-8"
    
    static func submitFeedback(subject: String, description: String, primaryCategory: String, secondaryCategory: String, type: String,name: String?, email: String?,  image: UIImage?, completion: @escaping (Result<Void, Error>) -> Void) async {
        
        let config = Statsig.getConfig("elrond")
        let userBackKey = config.getValue(forKey: "userBackKey", defaultValue: "")
        
        guard !userBackKey.isEmpty else {
            completion(.success(()))
            return
        }
        
        async let user = AuthSessionModel.getCurrentUser()
        async let windowBounds = UIScreen.main.bounds
        async let screenBounds = UIScreen.main.nativeBounds
        async let userAgent = "\(UIDevice.current.model); iOS \(UIDevice.current.systemVersion)"
        
        let encodedAttachment = image?.jpegData(compressionQuality: 0.75)?.base64EncodedString() ?? ""
        let appVersion = Bundle.main.infoDictionary?["CFBundleShortVersionString"] as? String
        let buildNumber = Bundle.main.infoDictionary?["CFBundleVersion"] as? String ?? ""
        let deviceName = await UIDevice.current.name
        let osName = await UIDevice.current.systemName
        let osVersion = await UIDevice.current.systemVersion
        let timezone = TimeZone.current.identifier
        
        var userBackObject: [String: String] = await [
            "access_token": userBackKey,
            "page": "mobile: iOS App \(appVersion ?? "").\(buildNumber)",
            "page_title": "\(deviceName), \(osName) \(osVersion)",
            "name": name ?? "",
            "email": email ?? "",
            "title": subject,
            "description": description,
            "categories": ["Mobile", type, primaryCategory, secondaryCategory].compactMap { $0.isEmpty ? nil : $0 }.joined(separator: ","),
            "window_x": "\(Int(windowBounds.width))",
            "window_y": "\(Int(windowBounds.height))",
            "user_agent": userAgent,
            "resolution_x": "\(Int(screenBounds.width))",
            "resolution_y": "\(Int(screenBounds.height))",
            "comment": description.isEmpty ? subject : description,
            "action": "feedback/new",
            "load_type": "mobile",
            "domain": "localhost",
            "pathname": "/",
            "demo": "false",
            "is_live": "false",
            "is_auto_screenshot": "false",
            "has_video": "false",
            "attachment_file_name": "image.jpg",
            "assignee": "0",
            "window_top": "0",
            "window_left": "0",
            "custom_data": timezone,
        ]
        
        if !encodedAttachment.isEmpty {
            userBackObject["attachment"] = "data:image/jpg;base64,\(encodedAttachment)"
        }
        guard let formData = encodeFormData(userBackObject) else {
            completion(.failure(URLError(.badURL)))
            return
        }
        
        var request = URLRequest(url: URL(string: "https://api.userback.io/?postWidget")!)
        request.httpMethod = "POST"
        request.addValue(contentTypeHeader, forHTTPHeaderField: "Content-Type")
        request.addValue("?0", forHTTPHeaderField: "sec-ch-ua-mobile")
        request.addValue("cors", forHTTPHeaderField: "sec-fetch-mode")
        request.addValue("cross-site", forHTTPHeaderField: "sec-fetch-site")
        request.addValue("empty", forHTTPHeaderField: "sec-fetch-dest")
        request.httpBody = formData
        
        URLSession.shared.dataTask(with: request) { data, response, error in
            if let error = error {
                DispatchQueue.main.async {
                    completion(.failure(error))
                }
            } else {
                DispatchQueue.main.async {
                    completion(.success(()))
                }
            }
        }.resume()
    }
    
    private static func encodeFormData(_ params: [String: String]) -> Data? {
        let pairs = params.compactMap { key, value -> String? in
            guard let escapedKey = key.addingPercentEncoding(withAllowedCharacters: .urlQueryAllowed),
                  let escapedValue = (key == "attachment" ? value.replacingOccurrences(of: "+", with: "%2B")
                    .replacingOccurrences(of: "/", with: "%2F")
                    .replacingOccurrences(of: "=", with: "%3D") : value.addingPercentEncoding(withAllowedCharacters: .urlQueryAllowed)) else {
                return nil
            }
            return "\(escapedKey)=\(escapedValue)"
        }
        return pairs.isEmpty ? nil : pairs.joined(separator: "&").data(using: .utf8)
    }
}

