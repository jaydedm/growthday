# Store Management with Zustand-x

This README provides an overview of the store management using `zustand-x` in our web app, focusing on Server-Side Rendering (SSR), state hydration, and synchronization across the client and server.

## Creating a Simple Client Side Store

To create a simple client side store, define your store's state, actions, and selectors. Here's a basic example for a theme store:

```typescript jsx
'use client';
import { createStore } from 'zustand-x';

export type SnackbarSeverity = 'error' | 'info' | 'success' | 'warning';

export type SnackbarStore = {
  isOpen: boolean;
  severity: SnackbarSeverity;
  message: ReactNode;
};

export const snackbarStore = createStore('snackbar')<SnackbarStore>({
  isOpen: false,
  severity: 'info',
  message: '',
})
.extendSelectors((set, get) => ({
  snackbarProps() {
    return {
      isOpen: get.isOpen(),
      severity: get.severity(),
      message: get.message(),
    }
  },
}))
.extendActions((set) => ({
  create(severity: SnackbarSeverity, message: ReactNode) {
    set.state((draft) => {
      draft.severity = severity;
      draft.message = message;
      draft.isOpen = true;
    });
  },
  close() {
    set.state((draft) => {
      draft.isOpen = false;
      draft.severity = 'info';
      draft.message = '';
    });
  },
}));
```

### Usage

```typescript jsx
export function Component() {
  const handleClick = () => {
    snackbarStore.set.create('success', <Trans id="successMessage">Your changes have been saved successfully!</Trans>)
    // or
    snackbarStore.set.state(draft => {
      draft.severity = 'success';
      draft.message = <Trans id="successMessage">Your changes have been saved successfully!</Trans>;
      draft.isOpen = true;
    })
  }
  const handleResetAndClose = () => {
    snackbarStore.set.close()
  }
}

export function SnackbarComponent() {
  const snackbarProps = snackbarStore.useTracked.props();
  const handleClick = () => {
    snackbarStore.set.create('success', <Trans id="successMessage">Your changes have been saved successfully!</Trans>)
  }
  const handleClose = () => {
    snackbarStore.set.close()
    // or just a simple close without resetting the state
    snackbarStore.set.isOpen(false)
  }
  return <Snackbar {...props} onClose={handleClose}/>
}
```

## Server-Side Rendering (SSR)

For SSR, the store creation and management is a little different.

### Creating a Store

To create a store, define your store's state, actions, and selectors. Here's a basic example for a auth store:

```typescript jsx
import { StateCreator } from 'zustand';
import { createStore } from 'zustand-x';

export type AuthStore = {
  userState: AuthUser | null;
};

export const authStore = createStore('auth')<AuthStore>(
  {
    userState: null,
  }
)
  .extendSelectors((state, get) => ({
    user() {
      return get.userState();
    },
    isSignedIn() {
      return !!get.userState();
    },
  }))
  .extendActions((set) => ({
    async getServerUser() {
      // this is how to use server actions inside of store
      'use server';
      const user: AuthUser | null = await thirdPartyGetUser();
      return user;
    },
  }));

```

#### Setup

Fill in state on the server for first render and hydration

In `RootLayout (src/app/[lang]/layout.tsx)`
```typescript jsx
export default async function RootLayout({ children, params: { lang }}: LayoutProps) {
  ...
  const user = await authStore.set.getServerUser();
  ...
  return (
    ...
        <Providers
          user={user}
          i18nSetupData={i18nSetupData}
          colorMode={colorMode}
        >
    ...
  );
```

In `Providers (src/app/[lang]/providers.tsx)`
```typescript jsx
export function Providers({ ..., user }: ProvidersProps) {
  ...
  authStore.set.userState(user);
  ...
```
This will hydrate the client store on first render from server.

#### Usage:

**Usage Guidelines:**
- Direct access to the store's state is discouraged to avoid state hydration issues on the first render, especially in SSR contexts.
- Prefer using extended selectors for accessing state to ensure that the hydrated state from the server is accurately reflected on the client during the initial render.

**Good Practices:**
- `authStore.useTracked.isSignedIn()`, `authStore.useTracked.user()` are recommended for getting updated sign-in state and user information, minimizing unnecessary re-renders.
- For server-side usage, prefer `authStore.get.user()`, `authStore.get.isSignedIn()` to directly access the current user or loading state without subscribing to state changes. This approach is suitable for server-side rendering (SSR) scenarios where reactivity is not required.

**Potential Pitfalls:**
- Using `authStore.use.user()` might lead to excessive re-renders due to state changes that are irrelevant to the consuming component.

**Avoid:**
- Accessing user state directly through `authStore.useTracked.userState()` or `authStore.get.userState()` as these practices can lead to inconsistencies between server-rendered and client-rendered UIs.
    

In server components
```typescript jsx
export async default function Page() {
  const user = authStore.get.user();
}
```  

In client components
```typescript jsx
export function AppHeader() {
  const user = authStore.useTracked.user();
  const isSignedIn = authStore.useTracked.isSignedIn();
}

```

Advanced Usage
--------------

### Syncing State Across Tabs

Leverage `zustand-sync-tabs` for synchronizing state across browser tabs:

Example: Auth State, when a user logs in or out.



```typescript jsx
import { syncTabs } from 'zustand-sync-tabs';

export const authStore = createStore('auth')<AuthStore>({ 
  // Initial State
}, {
  middlewares: [
    (config: StateCreator<AuthStore>) => syncTabs(config, { name: 'auth-sync-channel' }),
  ]
});
```

