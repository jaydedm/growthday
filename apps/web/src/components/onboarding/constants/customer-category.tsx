import { JournalType } from '@/__generated__/API';
import { MessageDescriptor } from '@lingui/core';
import { msg } from '@lingui/macro';

export type CustomerCategory = {
  id: string;
  title: MessageDescriptor;
};

export const customerCategoryList: CustomerCategory[] = [
  {
    id: 'ENTREPRENEUR',
    title: msg({
      id: 'onboarding.customer-category.list.entrepreneur',
      message: 'Entrepreneur or small business'
    })
  },
  {
    id: 'EMPLOYEE',
    title: msg({
      id: 'onboarding.customer-category.list.employee',
      message: 'Employee or individual'
    })
  },
  {
    id: 'STUDENT',
    title: msg({
      id: 'onboarding.customer-category.list.student',
      message: 'Student'
    })
  },
  {
    id: 'EXECUTIVE',
    title: msg({
      id: 'onboarding.customer-category.list.executive',
      message: 'Executive'
    })
  },
  {
    id: 'OTHER',
    title: msg({
      id: 'onboarding.customer-category.list.other',
      message: 'Other'
    })
  }
];
