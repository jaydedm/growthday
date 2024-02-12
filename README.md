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
```
pnpm nx sandbox backend --profile elrond-dev/gd-elrond
```
This process may take several minutes:
```
✨  Total time: 270.76s
```

## Start Web App (Development)
```
pnpm dev
```
