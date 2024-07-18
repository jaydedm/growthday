'use client';

import { ReactNode } from 'react';
import { createStore } from 'zustand-x';

export type SnackbarSeverity = 'error' | 'info' | 'success' | 'warning';

export type SnackbarStore = {
  isOpen: boolean;
  severity: SnackbarSeverity;
  message: ReactNode;
};

/**
 * Defines `snackbarStore` for managing snackbar notifications within the application.
 * This store is client-side only and utilizes `zustand-x` for state management. It manages
 * the visibility, severity, and message content of snackbars, providing a flexible way to
 * display notifications to the user.
 *
 * State:
 * - `isOpen`: A boolean indicating whether the snackbar is currently visible.
 * - `severity`: Categorizes the snackbar message as 'error', 'info', 'success', or 'warning',
 *   allowing for visual differentiation based on the type of notification.
 * - `message`: The content to be displayed in the snackbar. It can be a simple string or a
 *   more complex ReactNode, enabling the use of custom JSX elements within the message.
 *
 * Actions:
 * - `create`: Opens a snackbar with the specified severity and message. This action updates
 *   the store's state to reflect the provided parameters and sets `isOpen` to true, triggering
 *   the snackbar to appear with the specified content.
 * - `close`: Closes the snackbar and resets its state to the default values (`isOpen` set to
 *   false, `severity` to 'info', and `message` to an empty string), effectively clearing the
 *   current notification and preparing the store for the next message.
 *
 * Usage Guidelines:
 * - Use the `create` action to display a new snackbar notification, specifying the desired
 *   severity and message content. This provides a dynamic and user-friendly way to communicate
 *   information, warnings, errors, or success messages to the user.
 * - Invoke the `close` action to close the currently displayed snackbar and clear its content,
 *   typically in response to a user action (e.g., clicking a 'close' button) or automatically
 *   after a certain duration.
 *
 * Example:
 * ```typescript
 * snackbarStore.set.create('success', <Trans id="successMessage">Your changes have been saved successfully!</Trans>);
 * ```
 */

export let snackbarStoreTimeout: NodeJS.Timeout | undefined;

export const snackbarStore = createStore('snackbar')<SnackbarStore>({
  isOpen: false,
  severity: 'info',
  message: ''
}).extendActions((set) => ({
  create(severity: SnackbarSeverity, message: ReactNode) {
    if (snackbarStoreTimeout) {
      clearTimeout(snackbarStoreTimeout);
    }
    set.state((draft) => {
      draft.severity = severity;
      draft.message = message;
      draft.isOpen = true;
    });
  },
  close() {
    set.isOpen(false);
    snackbarStoreTimeout = setTimeout(() => {
      set.state((draft) => {
        draft.severity = 'info';
        draft.message = '';
      });
    }, 300);
  }
}));
