import { NodeSDK } from '@opentelemetry/sdk-node';
import { OTLPTraceExporter } from '@opentelemetry/exporter-trace-otlp-http';
import { Resource } from '@opentelemetry/resources';
import {
  ATTR_SERVICE_NAME,
  ATTR_SERVICE_VERSION
} from '@opentelemetry/semantic-conventions';
import { SimpleSpanProcessor } from '@opentelemetry/sdk-trace-node';

const DATADOG_AGENT_URL = process.env.DATADOG_AGENT_URL;
const NODE_ENV = process.env.NODE_ENV;

if (NODE_ENV === 'production' && DATADOG_AGENT_URL) {
  const sdk = new NodeSDK({
    resource: new Resource({
      [ATTR_SERVICE_NAME]: 'elrond-web-server',
      [ATTR_SERVICE_VERSION]: process.env.npm_package_version
    }),
    spanProcessors: [
      // @ts-ignore
      new SimpleSpanProcessor(new OTLPTraceExporter({ url: DATADOG_AGENT_URL }))
    ]
  });
  sdk.start();
}
