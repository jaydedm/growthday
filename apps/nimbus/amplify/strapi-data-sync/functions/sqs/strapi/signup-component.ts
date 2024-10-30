import { IAction } from './action';
import { ICustomComponent } from './custom-component';
import { IDescription } from './description';
import { IFlowMedia } from './flow-media';
import { IFormFields } from './form-fields';
import { IHeader } from './header';
import { IPlanTabs } from './plan-tabs';

/**
 * Model definition for Signup-component
 */
export interface ISignupComponent {
  id: number;
  readableTitle?: string;
  items: (
    | ({ __component: 'flow.header' } & IHeader)
    | ({ __component: 'flow.description' } & IDescription)
    | ({ __component: 'flow.flow-media' } & IFlowMedia)
    | ({ __component: 'signup-flow.custom-component' } & ICustomComponent)
    | ({ __component: 'form.form-fields' } & IFormFields)
    | ({ __component: 'subscription-plan.plan-tabs' } & IPlanTabs)
  )[];
  order?: number;
  action?: IAction;
  createdAt?: string | null;
  updatedAt?: string | null;
  publishedAt?: string | null;
}
