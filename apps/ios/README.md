## Mobile setup

### iOS:

Before starting the app, you'll need to add the generated ios/amplifyconfiguration.json file to your project via Xcode.

Next, generate models (Like amplifyconfiguration.json, these will also need to be manually added to your project via Xcode after they're generated):

```
npx amplify generate graphql-client-code --format=modelgen --model-target=swift --out=apps/ios
```

### SwiftLint Setup
Before running the app the first time, you'll need to install SwiftLint via homebrew by running:
`brew install SwiftLint`

#### Prod Environment
The production environment app id is `dydv7v85qzfcy`

### Sandbox Development

First you want to generate the config that points at your backend:

```
mkdir -p ./dev && npx ampx generate outputs --out-dir ./dev --stack {{amplify-nextamplifygen2-josef-sandbox-ca85e1081b}}
```

open the `./dev` dir and copy the file contents of `amplify_outputs.json` to: `amplify_outputs_dev.json` in xcode

Generate the models with the following command replacing the placeholder with your sandbox information

```
npx ampx generate graphql-client-code --out ./amplify/generated/models --format modelgen --model-target swift --stack {{amplify-nextamplifygen2-josef-sandbox-ca85e1081b}}
```

open the `./amplify/generated/models` directory and copy models into the `AmplifyModels` directory in xcode.
