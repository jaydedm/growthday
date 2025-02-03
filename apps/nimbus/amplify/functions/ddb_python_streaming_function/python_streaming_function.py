import base64
import json
import logging
import os
import time
from typing import Any, Dict
from urllib.parse import urlparse

import boto3
from aws_lambda_powertools import Tracer
from aws_lambda_powertools.utilities.typing import LambdaContext
from boto3.dynamodb.types import TypeDeserializer
from opensearchpy import OpenSearch, RequestsHttpConnection, AWSV4SignerAuth

# Environment variables
OPENSEARCH_ENDPOINT = os.environ['OPENSEARCH_ENDPOINT']
OPENSEARCH_REGION = os.environ['OPENSEARCH_REGION']
DEBUG = os.environ.get('DEBUG', '0') == "1"
OPENSEARCH_USE_EXTERNAL_VERSIONING = os.environ.get('OPENSEARCH_USE_EXTERNAL_VERSIONING', 'false') == "true"
DOC_TYPE = '_doc'
OPENSEARCH_MAX_RETRIES = 3

# Initialize AWS Lambda Powertools utilities
logger = logging.getLogger()
tracer = Tracer()
logger.setLevel(logging.DEBUG if DEBUG else logging.INFO)
logger.debug("Streaming to OpenSearch")

class DDBTypesEncoder(json.JSONEncoder):
    def default(self, obj: Any) -> Any:
        if isinstance(obj, set):
            return list(obj)
        return super().default(obj)

class StreamTypeDeserializer(TypeDeserializer):
    def _deserialize_n(self, value: str) -> Any:
        val = float(value)
        return int(value) if val.is_integer() else val

    def _deserialize_b(self, value: str) -> str:
        return value

class SearchableException(Exception):
    def __init__(self, status_code: int, payload: str):
        self.status_code = status_code
        self.payload = payload
        super().__init__(f'SearchableException: status_code={status_code}, payload={payload}')

@tracer.capture_method
def post_data_to_opensearch(payload: str, region: str, host: str) -> Dict[str, Any]:
    service = 'aoss'
    credentials = boto3.Session().get_credentials()
    auth = AWSV4SignerAuth(credentials, region, service)

    client = OpenSearch(
        hosts=[{'host': host, 'port': 443}],
        http_auth=auth,
        use_ssl=True,
        verify_certs=True,
        connection_class=RequestsHttpConnection,
        pool_maxsize=20,
    )

    response = client.bulk(body=payload)
    return response

@tracer.capture_method
def post_to_opensearch(payload: str) -> None:
    logger.debug('Payload: %s', payload)
    opensearch_region = OPENSEARCH_REGION or os.environ['AWS_REGION']
    opensearch_url = urlparse(OPENSEARCH_ENDPOINT)
    opensearch_endpoint = opensearch_url.netloc or opensearch_url.path

    retries = 0
    while retries < OPENSEARCH_MAX_RETRIES:
        if retries > 0:
            seconds = (2 ** retries) * 0.1
            logger.debug('Waiting for %.1f seconds', seconds)
            time.sleep(seconds)

        try:
            opensearch_ret = post_data_to_opensearch(
                payload, opensearch_region, opensearch_endpoint)

            if opensearch_ret.get('errors'):
                logger.error('OpenSearch post unsuccessful, errors present, took=%sms', opensearch_ret.get('took'))
                opensearch_errors = [item for item in opensearch_ret['items'] if item.get('index', {}).get('error')]
                logger.error('List of items with errors: %s', json.dumps(opensearch_errors))
            else:
                logger.debug('OpenSearch post successful, took=%sms', opensearch_ret.get('took'))
            break
        except SearchableException as e:
            logger.debug("Handling Exception: %s", e)
            if 500 <= e.status_code <= 599:
                retries += 1
            else:
                raise

def get_table_name_from_arn(arn: str) -> str:
    return arn.split(':')[5].split('/')[1]

def compute_doc_index(keys_raw: Dict[str, Any], deserializer: TypeDeserializer, formatIndex: bool = False) -> str:
    index = []
    for key in sorted(keys_raw):
        if formatIndex:
            index.append(f'{key}={deserializer.deserialize(keys_raw[key])}')
        else:
            index.append(deserializer.deserialize(keys_raw[key]))
    return '|'.join(map(str, index))

@tracer.capture_lambda_handler
def lambda_handler(event: Dict[str, Any], context: LambdaContext) -> None:
    logger.debug('Event: %s', json.dumps(event, indent=2))
    records = event['Records']

    ddb_deserializer = StreamTypeDeserializer()
    opensearch_actions = []
    cnt_insert = cnt_modify = cnt_remove = 0

    for record in records:
        logger.debug('Record: %s', json.dumps(record, indent=2))
        if record.get('eventSource') == 'aws:dynamodb':
            ddb = record['dynamodb']
            ddb_table_name = get_table_name_from_arn(record['eventSourceARN'])
            doc_seq = ddb['SequenceNumber']
        elif record.get('eventSource') == 'aws:kinesis':
            ddb = json.loads(base64.b64decode(record['kinesis']['data']))
            ddb_table_name = ddb['SourceTable']
            doc_seq = record['kinesis']['sequenceNumber']
        else:
            logger.error('Ignoring non-DynamoDB event sources: %s', record.get('eventSource'))
            continue

        doc_table = ddb_table_name.lower()
        doc_table_parts = doc_table.split('-')
        # Use indexName if present, otherwise extract from table parts or table itself
        doc_opensearch_index_name = doc_table_parts[0] if doc_table_parts else doc_table
        if 'indexName' in record:
            doc_opensearch_index_name = record['indexName']

        event_name = record['eventName'].upper()
        logger.debug('doc_table=%s, event_name=%s, seq=%s', doc_table, event_name, doc_seq)

        if event_name == 'AWS:KINESIS:RECORD':
            event_name = 'INSERT'

        is_ddb_insert_or_update = event_name in ('INSERT', 'MODIFY')
        is_ddb_delete = event_name == 'REMOVE'
        image_name = 'NewImage' if is_ddb_insert_or_update else 'OldImage'

        if image_name not in ddb:
            logger.warning('Cannot process stream if it does not contain %s', image_name)
            continue
        logger.debug('%s: %s', image_name, ddb[image_name])
        doc_fields = ddb_deserializer.deserialize({'M': ddb[image_name]})

        if OPENSEARCH_USE_EXTERNAL_VERSIONING and event_name == 'MODIFY' and '_deleted' in doc_fields and doc_fields['_deleted']:
            is_ddb_insert_or_update = False
            is_ddb_delete = True

        if event_name == 'INSERT':
            cnt_insert += 1
        elif event_name == 'MODIFY':
            cnt_modify += 1
        elif event_name == 'REMOVE':
            cnt_remove += 1
        else:
            logger.warning('Unsupported event_name: %s', event_name)

        logger.debug('Deserialized doc_fields: %s', doc_fields)

        if 'Keys' in ddb:
            doc_id = compute_doc_index(ddb['Keys'], ddb_deserializer)
        else:
            logger.error('Cannot find keys in ddb record')

        if is_ddb_insert_or_update:
            action = {'index': {'_index': doc_opensearch_index_name, '_id': doc_id}}
            if OPENSEARCH_USE_EXTERNAL_VERSIONING and '_version' in doc_fields:
                action['index'].update([
                    ('version_type', 'external'),
                    ('version', doc_fields['_version'])
                ])
                doc_fields.pop('_ttl', None)
                doc_fields.pop('_version', None)
            opensearch_actions.append(json.dumps(action))
            opensearch_actions.append(json.dumps(doc_fields, cls=DDBTypesEncoder))
            if 'id' in doc_fields and event_name == 'MODIFY':
                action = {'delete': {'_index': doc_opensearch_index_name, '_id': compute_doc_index(ddb['Keys'], ddb_deserializer, True)}}
                opensearch_actions.append(json.dumps(action))
        elif is_ddb_delete:
            action = {'delete': {'_index': doc_opensearch_index_name, '_id': doc_id}}
            if OPENSEARCH_USE_EXTERNAL_VERSIONING and '_version' in doc_fields:
                action['delete'].update([
                    ('version_type', 'external'),
                    ('version', doc_fields['_version'])
                ])
            opensearch_actions.append(json.dumps(action))

    opensearch_actions.append('')
    opensearch_payload = '\n'.join(opensearch_actions)
    logger.info('Posting to OpenSearch: inserts=%s updates=%s deletes=%s, total_lines=%s, bytes_total=%s',
                cnt_insert, cnt_modify, cnt_remove, len(opensearch_actions) - 1, len(opensearch_payload))
    post_to_opensearch(opensearch_payload)
