import { EnvironmentContext, JestEnvironmentConfig } from '@jest/environment';
import JSDOMEnvironment from 'jest-environment-jsdom';

class JSDOMEnvironmentExtended extends JSDOMEnvironment {
  constructor(config: JestEnvironmentConfig, context: EnvironmentContext) {
    super(config, context);

    this.global.ReadableStream = ReadableStream;
    this.global.TextDecoder = TextDecoder;
    this.global.TextEncoder = TextEncoder;

    this.global.Blob = Blob;
    if (typeof File !== 'undefined') {
      this.global.File = File;
    }
    this.global.Headers = Headers;
    this.global.FormData = FormData;
    this.global.Request = Request;
    this.global.Response = Response;
    this.global.Request = Request;
    this.global.Response = Response;
    this.global.URL = URL;
    this.global.fetch = fetch;
    this.global.structuredClone = structuredClone;

    // Define matchMedia
    this.global.matchMedia = this.matchMedia.bind(this);
  }

  // A basic matchMedia mock function
  matchMedia(query: any) {
    return {
      matches: false,
      media: query,
      onchange: null,
      addListener: () => {},
      removeListener: () => {},
      addEventListener: () => {},
      removeEventListener: () => {},
      dispatchEvent: () => false,
    };
  }
}

module.exports = JSDOMEnvironmentExtended;
