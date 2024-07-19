# GrowthDay 3.0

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

## Web setup

[Refer to Web Development Guide](./apps/web/README.md)

## Nimbus setup

[Refer to Nimbus Development Guide](./apps/nimbus/README.md)


## Mobile setup

### iOS:

Before starting the app, you'll need to add the generated ios/amplifyconfiguration.json file to your project via Xcode.

Next, generate models (Like amplifyconfiguration.json, these will also need to be manually added to your project via Xcode after they're generated):

```
npx amplify generate graphql-client-code --format=modelgen --model-target=swift --out=apps/ios
```

### Android

#### Prerequisites:
1. Install [Android studio](https://developer.android.com/studio?gad_source=1&gclid=Cj0KCQjwgJyyBhCGARIsAK8LVLNdArzJeRoyCzwA74eQkZdat4d1BiH-s753O7Q7tmkB6M6sPLN_6HoaAljmEALw_wcB&gclsrc=aw.ds) if you don't have it (latest version should be okay)
2. Install npm project dependencies for Amplify outputs generation
   - ``` cd apps/android && npm i```
   
3. Generate Amplify artifacts

#### Running your Amplify sandbox:
```
npm run sandbox
```
Note: This will automatically generate amplify_outputs.json, no need 
to run makeconfig after this. Each time a change is made to the backend definition 
in your sandbox, it will regenerate this file. 

#### Generate Amplify artifacts:

amplify_outputs.json (From main):

```
npm run makeconfig
```

Appsync models:
```
From Main:
npm run modelgen

From your sandbox:
npm run modelgen --stack=<your-stack-name>
```
Note: If generating models from your sandbox, you'll need to run modelgen
each time you deploy changes to any schema to get your updated models.

#### Running the project
Open the project in android studio, wait for indexing to finish and click play.
