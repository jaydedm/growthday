## Mobile setup

### iOS:

Before starting the app, you'll need to add the generated ios/amplifyconfiguration.json file to your project via Xcode.

Next, generate models (Like amplifyconfiguration.json, these will also need to be manually added to your project via Xcode after they're generated):

```
npx amplify generate graphql-client-code --format=modelgen --model-target=swift --out=apps/ios
```