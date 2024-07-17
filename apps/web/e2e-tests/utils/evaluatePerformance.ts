import { expect } from '../fixtures';
import { Page } from '@playwright/test';

//helper functions
export async function evaluateLoadTime(page: Page, goalLoadTime: number = 750) {
  const performance: any = await page.evaluate(() => performance.timing);
  const loadTime = performance.loadEventEnd - performance.navigationStart;
  expect(loadTime).toBeLessThan(goalLoadTime);
}
export async function evaluateResourcePerformance(
  page: Page,
  goalResourceTiming: number = 1000
) {
  const resourceTimingJSON = await page.evaluate(() =>
    JSON.stringify(window.performance.getEntriesByType('resource'))
  );

  const resourceTiming = JSON.parse(resourceTimingJSON);

  // narrow down for specific resource. For time being, checking all resources
  resourceTiming.forEach((resource: any) => {
    // adjust the expected value based on goals
    expect(resource.duration).toBeLessThan(goalResourceTiming); // Adjust the expected value based on goals
  });
}
export async function evaluatePaintTiming(
  page: Page,
  goalFirstPaintTiming: number = 1600,
  goalFirstContentfulPaintTiming: number = 2000
) {
  const paintTimingJSON = await page.evaluate(() =>
    JSON.stringify(window.performance.getEntriesByType('paint'))
  );

  const paintTiming = JSON.parse(paintTimingJSON);

  expect(paintTiming[0].startTime).toBeLessThan(goalFirstPaintTiming); // First paint
  expect(paintTiming[1].startTime).toBeLessThan(goalFirstContentfulPaintTiming); // First contentful paint
}
export async function evaluateLargestContentfulPaint(
  page: Page,
  goalLCP: number = 2000
) {
  const lcpJSON = await page.evaluate(() =>
    JSON.stringify(
      window.performance.getEntriesByType('largest-contentful-paint')
    )
  );

  const lcp = JSON.parse(lcpJSON);

  if (lcp.length > 0) {
    expect(lcp[0].renderTime).toBeLessThan(goalLCP);
  }
}
export async function evaluateCumulativeLayoutShift(
  page: Page,
  goalCLS: number = 0.1
) {
  const clsJSON = await page.evaluate(() =>
    JSON.stringify(window.performance.getEntriesByType('layout-shift'))
  );

  const cls = JSON.parse(clsJSON);

  // if cumulative layout shift isn't  empty, ensure it's under a certain threshold
  if (cls.length > 0) {
    expect(cls[0].value).toBeLessThan(goalCLS);
  }
}
export async function evaluateLongTaskPerformance(
  page: Page,
  goalLongTask: number = 50
) {
  const longTasksJSON = await page.evaluate(() =>
    JSON.stringify(window.performance.getEntriesByType('longtask'))
  );

  const longTasks = JSON.parse(longTasksJSON);

  if (longTasks.length > 0) {
    expect(longTasks[0].duration).toBeLessThan(goalLongTask);
  }
}
export async function evaluateUnusedJSResources(
  page: Page,
  goalUnusedJS: number = 1024
) {
  const jsJSON = await page.evaluate(() =>
    JSON.stringify(window.performance.getEntriesByType('resource'))
  );

  const jsResources = JSON.parse(jsJSON).filter(
    (resource: any) => resource.initiatorType === 'script'
  );

  const unusedJS = jsResources.filter(
    (resource: any) => resource.transferSize > 0 && resource.duration === 0
  );

  expect(unusedJS.length).toBeLessThan(goalUnusedJS);
}
export async function evaluateUnusedCSS(
  page: Page,
  goalUnusedCSS: number = 1024
) {
  const cssJSON = await page.evaluate(() =>
    JSON.stringify(window.performance.getEntriesByType('resource'))
  );

  const cssResources = JSON.parse(cssJSON).filter(
    (resource: any) => resource.initiatorType === 'link'
  );

  const unusedCSS = cssResources.filter(
    (resource: any) => resource.transferSize > 0 && resource.duration === 0
  );

  expect(unusedCSS.length).toBeLessThan(goalUnusedCSS);
}
export async function simulateSlowNetwork(
  page: Page,
  downloadThroughput: number,
  uploadThroughput: number,
  latency: number,
  route: string,
  goalLoadTime: number
) {
  const client = await page.context().newCDPSession(page);
  await client.send('Network.enable');
  await client.send('Network.emulateNetworkConditions', {
    offline: false,
    downloadThroughput: downloadThroughput,
    uploadThroughput: uploadThroughput,
    latency: latency
  });

  await page.goto(route);
  const performance: any = await page.evaluate(() => performance.timing);
  const loadTime = performance.loadEventEnd - performance.navigationStart;
  expect(loadTime).toBeLessThan(goalLoadTime);
}
