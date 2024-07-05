import { FeedbackFormValues } from '../types';
import { yupResolver } from '@hookform/resolvers/yup';
import { I18n } from '@lingui/core';
import * as yup from 'yup';

export function validationSchemaResolver(i18n: I18n) {
  const schema = yup.object().shape({
    type: yup.string().oneOf(['support', 'bug', 'feedback']).required(),
    supportTopic: yup.string().when('type', {
      is: (type: FeedbackFormValues['type']) => type === 'support',
      then: (schema) => schema.required(i18n.t('validations.required')),
      otherwise: (schema) => schema.notRequired(),
    }),
    feedbackType: yup.string().when('type', {
      is: (type: FeedbackFormValues['type']) => type === 'feedback',
      then: (schema) => schema.required(i18n.t('validations.required')),
      otherwise: (schema) => schema.notRequired(),
    }),
    bugLocation: yup.string().when('type', {
      is: (type: FeedbackFormValues['type']) => type === 'bug',
      then: (schema) => schema.required(i18n.t('validations.required')),
      otherwise: (schema) => schema.notRequired(),
    }),
    title: yup.string().required(i18n.t('validations.required')),
    message: yup.string().required(i18n.t('validations.required')),
  }) as yup.ObjectSchema<FeedbackFormValues>;
  return yupResolver(schema);
}
