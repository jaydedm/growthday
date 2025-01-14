'use client';

import useStableCallback from '@/hooks/use-stable-callback';
import { useUserbackWidget } from './use-userback-widget';
import { useAuthStore } from '@/stores/auth-store-provider';
import { useForcedRerendering } from '@mui/base/utils/useForcedRerendering';
import { useEffect, useRef, useState } from 'react';
import { useDebounceCallback } from 'usehooks-ts';

/**
 * Retrieves the Userback container element from the DOM.
 *
 * @returns {HTMLElement | null | undefined} The Userback container element if it exists, otherwise undefined.
 */
const getUserbackContainerEl = (): HTMLElement | null | undefined =>
  typeof document !== 'undefined'
    ? document.querySelector<HTMLElement>(
        '.userback-button-container:has(> ubdiv)'
      )
    : undefined;

/**
 * Retrieves the form submit button element from the DOM.
 *
 * @returns {HTMLElement | null | undefined} The form submit button element if it exists, otherwise undefined.
 */
const getFormSubmitEl = (): HTMLElement | null | undefined =>
  typeof document !== 'undefined'
    ? document.querySelector<HTMLElement>(
        'button.userback-controls-send.userback-button-input'
      )
    : undefined;

/**
 * Retrieves the screenshot preview element from the DOM.
 *
 * @returns {HTMLElement | null | undefined} The screenshot preview element if it exists, otherwise undefined.
 */
const getScreenshotPreviewEl = (): HTMLElement | null | undefined =>
  typeof document !== 'undefined'
    ? document.querySelector<HTMLElement>(
        'ubdiv.userback-controls-screenshot-preview'
      )
    : undefined;

/**
 * Retrieves the screenshot remove button element from the DOM.
 *
 * @returns {HTMLElement | null | undefined} The screenshot remove button element if it exists, otherwise undefined.
 */
const getScreenshotRemoveEl = (): HTMLElement | null | undefined =>
  typeof document !== 'undefined'
    ? document.querySelector<HTMLElement>(
        'btn.userback-controls-remove-screenshot'
      )
    : undefined;

/**
 * Retrieves the attachment preview element from the DOM.
 *
 * @returns {HTMLElement | null | undefined} The attachment preview element if it exists, otherwise undefined.
 */
const getAttachmentPreviewEl = (): HTMLElement | null | undefined =>
  typeof document !== 'undefined'
    ? document.querySelector<HTMLElement>(
        'ubdiv.userback-controls-attachment-name'
      )
    : undefined;

/**
 * Retrieves the attachment remove button element from the DOM.
 *
 * @returns {HTMLElement | null | undefined} The attachment remove button element if it exists, otherwise undefined.
 */
const getAttachmentRemoveEl = (): HTMLElement | null | undefined =>
  typeof document !== 'undefined'
    ? document.querySelector<HTMLElement>(
        'btn.userback-controls-remove-attachment'
      )
    : undefined;

/**
 * Retrieves the title input element from the DOM.
 *
 * @returns {HTMLInputElement | null | undefined} The title input element if it exists, otherwise undefined.
 */
const getTitleEl = (): HTMLInputElement | null | undefined =>
  typeof document !== 'undefined'
    ? document.querySelector<HTMLInputElement>(
        'ubdiv.userback-controls-form  input[name="title"]'
      )
    : undefined;

/**
 * Retrieves the description textarea element from the DOM.
 *
 * @returns {HTMLTextAreaElement | null | undefined} The description textarea element if it exists, otherwise undefined.
 */
const getDescriptionEl = (): HTMLTextAreaElement | null | undefined =>
  typeof document !== 'undefined'
    ? document.querySelector<HTMLTextAreaElement>(
        'ubdiv.userback-controls-form textarea[name="description"]'
      )
    : undefined;

/**
 * Retrieves the success element from the DOM after submitting form.
 *
 * @returns {HTMLTextAreaElement | null | undefined} The description textarea element if it exists, otherwise undefined.
 */
const getSendSuccessEl = (): HTMLElement | null | undefined =>
  typeof document !== 'undefined'
    ? document.querySelector<HTMLElement>(
        'ubdiv.userback-controls-send-success'
      )
    : undefined;

export type UseUserbackUtilsProps = {
  onClose?: () => Promise<void> | void;
  afterSend?: () => Promise<void> | void;
};

/**
 * Provides utilities for interacting with Userback, a feedback and bug reporting tool.
 *
 * This hook facilitates operations such as opening and closing the Userback interface, submitting feedback,
 * attaching or removing files and screenshots, and tracking the state of the Userback widget.
 *
 * @param [props] - Optional parameters for the hook.
 * @param [props.onClose] - Optional callback function that is called when the Userback widget is closed.
 * @param [props.afterSend] - Optional callback function that is called after feedback is sent.
 *
 * @returns An object containing various methods and properties to interact with the Userback widget.
 *
 * The returned object includes:
 * - `isOpen`: A boolean indicating whether the Userback widget is currently open.
 * - `open`: A function to open the Userback widget.
 * - `close`: A function to close the Userback widget.
 * - `submit`: A function to programmatically submit feedback to Userback.
 * - `isFileAttached`: A boolean indicating whether a file is currently attached in the feedback form.
 * - `attachFile`: A function to programmatically attach a file in the feedback form.
 * - `removeFile`: A function to remove an attached file from the feedback form.
 * - `isScreenshotAttached`: A boolean indicating whether a screenshot is currently attached in the feedback form.
 * - `captureScreenshot`: A function to capture a screenshot and attach it to the feedback form.
 * - `removeScreenshot`: A function to remove an attached screenshot from the feedback form.
 * - `forceUpdate`: A function to force the component to re-render.
 * - `isCapturing`: A boolean indicating whether a screenshot is currently being captured.
 *
 * @example
 * const {
 *   open,
 *   close,
 *   submit,
 *   isFileAttached,
 *   attachFile,
 *   removeFile,
 *   isScreenshotAttached,
 *   captureScreenshot,
 *   removeScreenshot,
 *   forceUpdate,
 *   isCapturing
 * } = useUserbackUtils();
 */
export function useUserbackUtils(props?: UseUserbackUtilsProps) {
  const authStore = useAuthStore();
  const isAfterSendingRef = useRef(false);
  const afterSend = useStableCallback(props?.afterSend);
  const onClose = useStableCallback(props?.onClose);
  const [isCapturing, setIsCapturing] = useState(false);
  const _forceUpdate = useForcedRerendering();
  const forceUpdate = useDebounceCallback(_forceUpdate, 100);
  const user = authStore.useTracked.user();
  const [isLoaded, setIsLoaded] = useState(false);

  const { data: ub } = useUserbackWidget({
    on_load: () => {
      setTimeout(() => setIsLoaded(true), 300);
    }
  });

  useEffect(() => {
    if (user && ub) {
      // Custom uuid for existing 2.0 users
      // For newly created users, custom uuid and id is same
      // After signup, custom:uuid is set in background thereby takes time and
      // comes up null just after signup
      const userId = user['custom:uuid'] || user.id;
      const name =
        user.name ||
        `${user.given_name ?? ''} ${user.family_name ?? ''}`.trim() ||
        'Guest User';
      const email = user.email;
      ub.identify(userId, { name, email });
      ub.setName(name);
      ub.setEmail(email);
    }
  }, [user, ub]);

  const isOpen = (() => {
    const el = getUserbackContainerEl();
    if (el) {
      return el.getAttribute('isopen') === 'true';
    }
    return false;
  })();

  /**
   * Opens the Userback widget if it is not already open.
   */
  const open = () => {
    if (!isOpen) {
      ub?.open();
    }
  };

  /**
   * Closes the Userback widget and calls the onClose callback if provided.
   */
  const close = () => {
    ub?.close();
    onClose();
  };

  /**
   * Programmatically submits feedback to Userback.
   *
   * @param {Object} props - The properties for submitting feedback.
   * @param {string} props.categories - The categories to assign to the feedback.
   * @param {string} props.title - The title of the feedback.
   * @param {string} props.description - The description of the feedback.
   * @param {any} props.data - Additional data to include with the feedback.
   */
  const submit = (props: {
    categories: string;
    title: string;
    description: string;
    data: any;
  }) => {
    open();
    setTimeout(() => {
      const titleEl = getTitleEl();
      if (titleEl) {
        titleEl.value = props.title || props.description;
      }
      const descriptionEl = getDescriptionEl();
      if (descriptionEl) {
        descriptionEl.value = props.description || props.title;
      }

      ub?.setCategories(props.categories);
      ub?.setData(props.data);
      getFormSubmitEl()?.click();
    });
  };

  const isFileAttached = Boolean(
    getAttachmentPreviewEl()?.style?.display === 'block'
  );

  /**
   * Programmatically opens the Userback widget and clicks the attachment button to attach a file.
   */
  const attachFile = () => {
    open();
    setTimeout(() => {
      document
        .querySelector<HTMLElement>('btn.userback-controls-add-attachment')
        ?.click();
    });
  };

  /**
   * Removes an attached file from the feedback form.
   */
  const removeFile = () => getAttachmentRemoveEl()?.click();

  const isScreenshotAttached = Boolean(
    getScreenshotPreviewEl()?.style?.display === 'block'
  );

  /**
   * Programmatically opens the Userback widget and clicks the screenshot button to capture a screenshot.
   */
  const captureScreenshot = () => {
    open();
    setTimeout(() => {
      document
        .querySelector<HTMLElement>('btn.userback-controls-add-screenshot')
        ?.click();
    });
  };

  /**
   * Removes an attached screenshot from the feedback form.
   */
  const removeScreenshot = () => getScreenshotRemoveEl()?.click();

  /**
   * Sets up a MutationObserver to monitor the Userback container element for attribute and child list changes.
   * Updates the capturing state and forces a component re-render based on observed changes.
   */
  useEffect(() => {
    if (ub) {
      let observer: MutationObserver | null;
      const el = getUserbackContainerEl();
      if (el) {
        const config = { attributes: true, childList: true, subtree: true };
        const callback = () => {
          const drawing = el.getAttribute('drawing');
          if (drawing === 'true') {
            setIsCapturing(true);
          } else {
            setIsCapturing(false);
          }
          if (!isAfterSendingRef.current && getSendSuccessEl()) {
            isAfterSendingRef.current = true;
            afterSend();
            ub?.close();
            onClose();
          }
          forceUpdate();
        };
        observer = new MutationObserver(callback);
        observer.observe(el, config);
      }
      return () => {
        observer?.disconnect();
      };
    }
  }, [isLoaded, afterSend, forceUpdate, onClose, ub]);

  return {
    ub,
    isOpen,
    open,
    close,
    submit,
    isFileAttached,
    attachFile,
    removeFile,
    isScreenshotAttached,
    captureScreenshot,
    removeScreenshot,
    forceUpdate,
    isCapturing
  };
}
