import Amplify
import AWSS3StoragePlugin
import Foundation
import AWSCognitoAuthPlugin
import AWSAPIPlugin

struct AmplifyConfiguration {
    static func configure() throws {
        try Amplify.add(plugin: AWSCognitoAuthPlugin())
        try Amplify.add(plugin: AWSAPIPlugin(modelRegistration: AmplifyModels()))
        try Amplify.add(plugin: AWSS3StoragePlugin())

        // Load the amplify configuration from the bundle
        let defaults = UserDefaults.standard
        let environment = defaults.string(forKey: "amplifyEnvironment") ?? EnvOptions.dev.rawValue
        if let path = Bundle.main.path(forResource: environment, ofType: "json"),
           let data = try? Data(contentsOf: URL(fileURLWithPath: path)),
           var config = try? JSONSerialization.jsonObject(with: data, options: []) as? [String: Any] {

            // Modify the `redirect_sign_in_uri` and `redirect_sign_out_uri` so that Social Signin redirects back to app
            if var auth = config["auth"] as? [String: Any],
               var oauth = auth["oauth"] as? [String: Any] {
                oauth["redirect_sign_in_uri"] = [
                    "growthday-elrond://callback"
                ]
                oauth["redirect_sign_out_uri"] = [
                    "growthday-elrond://sign-out"
                ]
                auth["oauth"] = oauth
                config["auth"] = auth
            }
            // Convert the modified configuration back to JSON data
            let modifiedData = try JSONSerialization.data(withJSONObject: config, options: [])

            // Create an `AmplifyOutputs` instance with the modified data
            let customAmplifyOutputs = AmplifyOutputs.data(modifiedData)

            // Configure Amplify with the custom configuration
            try Amplify.configure(with: customAmplifyOutputs)
        } else {
            print("Failed to load or parse the amplify_outputs.json")
        }
    }
}

enum EnvOptions: String, CaseIterable {
    case dev = "amplify_outputs_dev"
    case prod = "amplify_outputs_prod"
    
    var displayName: String {
        switch self {
        case .dev:
            return "Development"
        case .prod:
            return "Production"
        }
    }
    
    static var storageKey: String {
        "amplifyEnvironment"
    }
    
    static func load() -> EnvOptions {
        let storedResult = UserDefaults.standard.string(forKey: self.storageKey) ?? ""
        return EnvOptions(rawValue: storedResult) ?? .dev
    }
    
    static func save(_ environment: EnvOptions) {
        UserDefaults.standard.set(environment.rawValue, forKey: self.storageKey)
    }
}
