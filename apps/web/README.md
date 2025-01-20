# GrowthDay Web Client

Welcome to GrowthDay's Web Client repository. This project is bootstrapped with Next.js, enriched with an ecosystem of advanced tools and services to provide a fast, scalable, and SEO-friendly user experience.

## Table Of Contents

* [👁️ Style Guide](./docs/style-guide.md)
* [🗄️ Project Structure](./docs/project-structure.md)

## 🚀 Technologies

- **Next.js with App Router**: Offers a robust framework for our web application, providing efficient routing and server-side rendering capabilities.
- **Material-UI (MUI)**: A UI framework that empowers us to design a visually stunning and intuitive interface.
- [**Zustand-x**](./docs/store.md): Simplifies state management with an easy-to-use API, ensuring our app's state is managed effectively across components.
- **AWS Amplify**: Facilitates deployment, API interactions via GraphQL, and user authentication.
- [**Lingui.js with custom Next.js integration**](./docs/i18n.md): Handles internationalization, making the platform accessible to a global audience.
- **AWS Translate**: Automates the translation process for our locales, ensuring content is available in multiple languages.
- **RudderStack**: Provides analytics solutions to gain insights into user interactions and platform performance.
- [**React Hook Form with Yup**](./docs/forms.md): Enhances form handling and validation, ensuring a seamless user experience with efficient and scalable forms.


## 🚴 Getting Started

To contribute to the GrowthDay Web Platform, start by setting up your local development environment:

1. **Clone the repository**:
   ```bash
   git clone https://github.com/GrowthDay/client.git
   ```

2. **Add Environment Variables**:
    ```bash
    touch .env
    ```
    Or you can just manually create the file at /client/apps/web/.env.
    Inside the `.env` file add the following:
    ```
    APP_URL="http://localhost:3000"
    AWS_PROFILE=elrond-dev/gd-elrond
    AWS_REGION=us-east-1
    ```

3. **Assume Role**:
    ```
    assume elrond-dev/gd-elrond
    ```

4. **Install dependencies**:
   ```bash
   npm install
   ```
   
5. **Run the development server**:
   ```bash
   npm run dev
   ```

Open http://localhost:3000 to view it in your browser. The page will auto-reload if you make edits.

## 🌍 Environment Variables

To ensure the application runs correctly in your local development environment, you'll need to set the following environment variables in a `.env` or `.env.local` file:

```ini
# AWS Profile and region used for pulling in amplify config
AWS_REGION=us-east-1
AWS_PROFILE=elrond-dev/gd-elrond


# Amplify APP Id to pull ampify config for dev environment. DO NOT USE THIS if you wanna use your own sandbox account. As well, only use this if you wanna override the default dev env set
AMPLIFY_APP_ID=


# (Optional) Amplify Sandbox Id to pull ampify config from your sandbox env.  USE THIS if you wanna use your own sandbox account
AMPLIFY_SANDBOX_STACK_ID=


# App environment and url where it is hosted.
# - App environment is used to differentiate between dev vs prod env, for services like datadog, statsig etc.  
# - Next.js server needs static host name for generating metadata, as well as the auth sdk needs it for generating redirect url for social logins
NEXT_PUBLIC_APP_ENV=dev
NEXT_PUBLIC_APP_URL=http://localhost:3000


# Please add rudderstack environment variables here
NEXT_PUBLIC_RUDDERSTACK_DATA_PLANE_URL=
NEXT_PUBLIC_RUDDERSTACK_WRITE_KEY=


# Recaptcha site key to enable recaptcha during signup
NEXT_PUBLIC_RECAPTCHA_SITE_KEY=        


# Please add braze environment variables here
NEXT_PUBLIC_BRAZE_API_KEY=
NEXT_PUBLIC_BRAZE_SDK_ENDPOINT=


# Stripe publishable key for payments, credit card collection etc.
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=


# Datadog env variables for RUM web client for client side metrics
NEXT_PUBLIC_DATADOG_APPLICATION_ID=
NEXT_PUBLIC_DATADOG_CLIENT_TOKEN=

# Datadog agent URL for collecting traces and metrics for serverside
DATADOG_AGENT_URL=

# Branch key for setting up deep linking, event tracking, user attribution and analytics.
NEXT_PUBLIC_BRANCH_KEY=

# Statsig client key for feature gate and dynamic configs
NEXT_PUBLIC_STATSIG_CLIENT_KEY=
NEXT_PUBLIC_STATSIG_PROXY_URL=

# Firstrpomoter public key and domain for referral tracking
NEXT_PUBLIC_FIRSTPROMOTER_PUBLIC_KEY=
NEXT_PUBLIC_FIRSTPROMOTER_PUBLIC_DOMAIN=

# Clarity key for campaign session recording
NEXT_PUBLIC_CLARITY_KEY=
```

## 🔧 Available Commands

Our `package.json` includes several scripts to assist with development, testing, and deployment:

- **`npm run dev`**: Starts the Next.js development server, allowing for live reloading and a dynamic development experience.
- **`npm run build`**: Builds the production version of the application, optimizing it for deployment.
- **`npm run start`**: Runs the built application in production mode.
- **`npm run lint`**: Executes Next.js's built-in linter to catch and fix stylistic and logical errors in the codebase.
- **`npm run e2e`**: Launches end-to-end tests using Playwright to ensure the application behaves as expected across different browsers and scenarios.
- **`npm run extract`**: Extracts messages for internationalization from the codebase using Lingui.js, preparing them for translation.
- **`npm run extract:clean`**: Similar to `npm run extract` but also cleans up obselete messages
- **`npm run translate`**: Utilizes a custom script alongside AWS Translate to automatically translate the extracted messages, streamlining the localization process.

