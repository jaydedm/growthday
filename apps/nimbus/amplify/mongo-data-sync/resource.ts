import * as cdk from 'aws-cdk-lib';
import * as sns from 'aws-cdk-lib/aws-sns';
import * as sqs from 'aws-cdk-lib/aws-sqs';
import * as subscriptions from 'aws-cdk-lib/aws-sns-subscriptions';
import { Construct } from 'constructs';
import { getCdkContext } from '../utils/get-cdk-context';

export class MongoDataSync extends Construct {
  readonly id: string;
  public readonly mongoSyncTopic: sns.Topic;
  public readonly dailyLifeScoreQueue: sqs.Queue;
  public readonly monthlyLifeScoreQueue: sqs.Queue;
  public readonly journalQueue: sqs.Queue;
  public readonly noteQueue: sqs.Queue;
  public readonly growthCoinTransactionsQueue: sqs.Queue;
  public readonly dailyLifeScoreDeadLetterQueue: sqs.Queue;
  public readonly monthlyLifeScoreDeadLetterQueue: sqs.Queue;
  public readonly journalDeadLetterQueue: sqs.Queue;
  public readonly noteDeadLetterQueue: sqs.Queue;
  public readonly growthCoinTransactionsDeadLetterQueue: sqs.Queue;
  readonly stack: cdk.Stack;

  constructor(scope: Construct, id: string) {
    super(scope, id);
    this.id = id;
    this.stack = cdk.Stack.of(this);

    this.mongoSyncTopic = this.createSnsTopic();

    this.dailyLifeScoreDeadLetterQueue =
      this.createDeadLetterQueue('DailyLifeScore');
    this.monthlyLifeScoreDeadLetterQueue =
      this.createDeadLetterQueue('MonthlyLifeScore');
    this.journalDeadLetterQueue = this.createDeadLetterQueue('Journal');
    this.noteDeadLetterQueue = this.createDeadLetterQueue('Note');
    this.growthCoinTransactionsDeadLetterQueue = this.createDeadLetterQueue(
      'GrowthCoinTransactions'
    );

    this.dailyLifeScoreQueue = this.createQueue(
      'DailyLifeScore',
      this.dailyLifeScoreDeadLetterQueue
    );
    this.monthlyLifeScoreQueue = this.createQueue(
      'MonthlyLifeScore',
      this.monthlyLifeScoreDeadLetterQueue
    );
    this.journalQueue = this.createQueue(
      'Journal',
      this.journalDeadLetterQueue
    );
    this.noteQueue = this.createQueue('Note', this.noteDeadLetterQueue);
    this.growthCoinTransactionsQueue = this.createQueue(
      'GrowthCoinTransactions',
      this.growthCoinTransactionsDeadLetterQueue
    );

    this.setupSubscriptions();
  }

  private createSnsTopic(): sns.Topic {
    return new sns.Topic(this, `${this.id}MongoDataSyncTopic`, {
      topicName: this.createName('MongoDataSyncTopic')
    });
  }

  private createDeadLetterQueue(name: string): sqs.Queue {
    return new sqs.Queue(this, `${this.id}${name}DeadLetterQueue`, {
      queueName: this.createName(`${name}DeadLetterQueue`),
      retentionPeriod: cdk.Duration.days(7)
    });
  }

  private createQueue(name: string, deadLetterQueue: sqs.Queue): sqs.Queue {
    return new sqs.Queue(this, `${this.id}${name}Queue`, {
      queueName: this.createName(`${name}Queue`),
      visibilityTimeout: cdk.Duration.seconds(300),
      // It is needed as there is delay when user migration lambda triggers the event and actual user creation
      deliveryDelay: cdk.Duration.seconds(45),
      deadLetterQueue: {
        maxReceiveCount: 1,
        queue: deadLetterQueue
      }
    });
  }

  private setupSubscriptions(): void {
    [
      this.dailyLifeScoreQueue,
      this.monthlyLifeScoreQueue,
      this.journalQueue,
      this.noteQueue,
      this.growthCoinTransactionsQueue
    ].forEach((queue) => {
      this.mongoSyncTopic.addSubscription(
        new subscriptions.SqsSubscription(queue)
      );
    });
  }

  private createName(serviceName: string) {
    const context = getCdkContext();
    return `${context.name}${serviceName}MongoSync`;
  }
}
