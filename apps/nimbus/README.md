This is a [Next.js](https://nextjs.org/) project bootstrapped with [`create-next-app`](https://github.com/vercel/next.js/tree/canary/packages/create-next-app).

## Getting Started

### Pull the amplify environment for nimbus from Dev

```bash
amplify pull --appId d36if3snfitqwc --envName dev
```

### Make your dev sandbox env

```bash
amplify add env `<yourname>`dev
```

### Workflow

Once you have your dev setup then you can use the standard Amplify workflow to either modify the backend and frontend locally and then use `amplify push` to update the running environment or modify in AmplifyStudio and then do an `amplify pull` to sync those changes locally.

The general workflow is:
*  Before any work on an amplify change in a feature branch, `amplify pull`  whichever env you intend to push into when finished (dev, main, etc)
*  `amplify env checkout <your env>`
*  `amplify push`
*  Make all of your changes, test as needed in your dev environment
*  amplify env checkout <whichever branch you intend to merge into>  (This might not be necessary)
*  Open PR

See Amplify docs for specific examples: https://docs.amplify.aws/javascript/tools/console/data/data-model/#pageMain

## Frontend development

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/basic-features/font-optimization) to automatically optimize and load Inter, a custom Google Font.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js/) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/deployment) for more details.

