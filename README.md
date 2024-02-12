# GrowthDay 3.0

## CLI Dependencies

### pnpm
```
npm i -g pnpm
```

### AWS CLI
```
curl "https://awscli.amazonaws.com/AWSCLIV2.pkg" -o "AWSCLIV2.pkg"
sudo installer -pkg AWSCLIV2.pkg -target /
```
Delete the AWSCLIV2.pkg file when installation is completed.

### Granted
```
brew tap common-fate/granted
brew install granted
```
After installation, assume the elrond role established by your admin:
```
granted sso populate --sso-region us-east-1 https://growthday.awsapps.com/start
assume elrond-dev/gd-elrond
```

## Clone
```
git clone https://github.com/GrowthDay/client.git
cd client
```

## Install Dependencies
```
pnpm i
```

## Start Amplify Sandbox
### Web:
```
pnpm nx sandbox backend --profile elrond-dev/gd-elrond
```
### Mobile - Android: 
```
pnpm nx sandbox backend --config-format=json-mobile --config-out-dir=../android/app/src/main/res/raw
```
### Mobile - iOS:
```
pnpm nx sandbox backend --config-format=json-mobile --config-out-dir=../ios
```
This process may take several minutes:
```
✨  Total time: 270.76s
```

## Start Web App (Development)
```
pnpm dev
```

## Additional Mobile setup

### iOS:
Before starting the app, you'll need to add the generated ios/amplifyconfiguration.json file to your project via Xcode. 

Next, generate models (Like amplifyconfiguration.json, these will also need to be manually added to your project via Xcode after they're generated):
```
npx amplify generate graphql-client-code --format=modelgen --model-target=swift --out=apps/ios
```

### Android
Generate models:
```
npx amplify generate graphql-client-code --format=modelgen --model-target=java --out=apps/android/app/src/main/java
```



