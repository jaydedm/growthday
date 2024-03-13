# Handling Forms with React Hook Form, Yup, and Lingui

Leveraging React Hook Form, Yup, and Lingui i18n, along with React Hook Form MUI components, we can create efficient, scalable, and internationalized forms. This document provides an overview of integrating these technologies to build forms with React.

## How to Use

### React Hook Form

React Hook Form simplifies form management by minimizing re-renders and improving performance. It works seamlessly with Material-UI components, making it a great choice for React applications.

### Yup

Yup is a schema builder for value parsing and validation. Define a schema to validate form fields against specific requirements.

### React Hook Form MUI ([Demo](https://react-hook-form-material-ui.vercel.app))

`react-hook-form-mui` is a set of wrapper components that integrate Material-UI components with React Hook Form.

#### Available components
1. AutocompleteElement
2. TextFieldElement
3. SelectElement
4. MultiSelectElement
5. RadioButtonGroup
6. CheckboxButtonGroup
7. CheckboxElement
8. SwitchElement
9. PasswordElement
10. DatePickerElement
11. SliderElement
12. ToggleButtonGroupElement

## Examples

### Basic Form

This example demos a simple form with Form Container.

```typescript jsx
'use client';

import Button from '@mui/material/Button';
import { useLingui } from '@lingui/react';
import { TextFieldElement, FormContainer } from 'react-hook-form-mui';

type FormInput = {
  name: string;
  email: string;
};

export const MyForm = () => {
  const { i18n } = useLingui();
  const defaultValues: FormInput = {
    name: '',
    email: ''
  };
  const onSubmit = (data: FormInput) => console.log(data);
  return (
    <FormContainer defaultValues={defaultValues} onSuccess={onSubmit}>
      <TextFieldElement name="name" label={i18n.t('form.nameLabel')} />
      <TextFieldElement name="email" label={i18n.t('form.emailLabel')} />
      <Button type="submit">{i18n.t('form.submitButton')}</Button>
    </FormContainer>
  );
};
```

### Form with Validations & Translations

This example demos a form with Form Container, Validations and Lingui for translations.

```typescript jsx
'use client';

import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { I18n } from '@lingui/core';
import Button from '@mui/material/Button';
import { useLingui } from '@lingui/react';
import { TextFieldElement, FormContainer } from 'react-hook-form-mui';

type FormInput = {
  name: string;
  email: string;
};

function validationSchemaResolver(i18n: I18n) {
  const schema: yup.ObjectSchema<FormInput> = yup.object().shape({
    name: yup.string().required(i18n.t('validations.required')),
    email: yup
      .string()
      .email(i18n.t('validations.invalidEmail'))
      .required(i18n.t('validations.required')),
  });
  return yupResolver(schema);
}

export const MyForm = () => {
  const { i18n } = useLingui();
  const defaultValues: FormInput = {
    name: '',
    email: ''
  };
  const onSubmit = (data: FormInput) => console.log(data);
  return (
    <FormContainer defaultValues={defaultValues} resolver={validationSchemaResolver(i18n)} onSuccess={onSubmit}>
      <TextFieldElement name="name" label={i18n.t('form.nameLabel')} />
      <TextFieldElement name="email" label={i18n.t('form.emailLabel')} />
      <Button type="submit">{i18n.t('form.submitButton')}</Button>
    </FormContainer>
  );
};
```

### Form with Custom FormContext, Validations & Translations

This example demos a form with Custom FormContext, Form Container, Validations and Lingui for translations.

```typescript jsx
'use client';

import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { I18n } from '@lingui/core';
import Button from '@mui/material/Button';
import { useLingui } from '@lingui/react';
import { useForm, TextFieldElement, FormContainer } from 'react-hook-form-mui';

type FormInput = {
  name: string;
  email: string;
};

function validationSchemaResolver(i18n: I18n) {
  const schema: yup.ObjectSchema<FormInput> = yup.object().shape({
    name: yup.string().required(i18n.t('validations.required')),
    email: yup
      .string()
      .email(i18n.t('validations.invalidEmail'))
      .required(i18n.t('validations.required')),
  });
  return yupResolver(schema);
}

export const MyForm = () => {
  const { i18n } = useLingui();

  const defaultValues: FormInput = {
    name: '',
    email: ''
  };

  const formContext = useForm<FormInput>({
    defaultValues,
    resolver: validationSchemaResolver(i18n),
  });

  const onSubmit = (data: FormInput) => console.log(data);

  return (
    <FormContainer formContext={formContext} onSuccess={onSubmit}>
      <TextFieldElement name="name" label={i18n.t('form.nameLabel')} />
      <TextFieldElement name="email" label={i18n.t('form.emailLabel')} />
      <Button type="submit">{i18n.t('form.submitButton')}</Button>
    </FormContainer>
  );
};
```

## Other Key Features

### Custom Form Control

This example demos how to create a custom form control

```typescript jsx
'use client';

import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { I18n } from '@lingui/core';
import AddOutlined from '@mui/icons-material/AddOutlined';
import RemoveOutlined from '@mui/icons-material/RemoveOutlined';
import { Chip } from '@mui/material';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import { useLingui } from '@lingui/react';
import IconButton from '@mui/material/IconButton';
import Stack from '@mui/material/Stack';
import { FormContainer, useController } from 'react-hook-form-mui';

type CustomControlProps = {
  name: string;
  // ... any other props
};

const CustomCounter = ({
                         name /* ... rest of the props */,
                       }: CustomControlProps) => {
  const { field, fieldState, formState } = useController({
    name,
  });
  console.log('fieldState', fieldState);
  console.log('field', field);
  return (
    <Stack>
      <Stack spacing={2} direction="row" alignItems="center">
        <IconButton
          onClick={() => field.onChange(field.value - 1)}
          size="small"
        >
          <RemoveOutlined />
        </IconButton>
        <Chip size="medium" label={field.value} color="primary" />
        <IconButton
          onClick={() => field.onChange(field.value + 1)}
          size="small"
        >
          <AddOutlined />
        </IconButton>
      </Stack>
      {fieldState.error && (
        <Alert color="error">{fieldState.error.message}</Alert>
      )}
    </Stack>
  );
};

type FormInput = {
  counter: number;
};

function validationSchemaResolver(i18n: I18n) {
  const schema: yup.ObjectSchema<FormInput> = yup.object().shape({
    counter: yup
      .number()
      .required(i18n.t('validations.required'))
      .positive(i18n.t('validations.shouldBePositiveNumber')),
  });
  return yupResolver(schema);
}

export const MyForm = () => {
  const { i18n } = useLingui();
  const defaultValues: FormInput = {
    counter: 0,
  };
  const onSubmit = (data: FormInput) => console.log(data);
  return (
    <FormContainer
      resolver={validationSchemaResolver(i18n)}
      defaultValues={defaultValues}
      onSuccess={onSubmit}
    >
      <CustomCounter name="counter" />
      <Button type="submit">{i18n.t('form.submitButton')}</Button>
    </FormContainer>
  );
};

```

![Custom Control Demo](./form-custom-control-demo.gif)

### Watching fields

This example demos multiple options to watch a field, or multiple fields, or all form values

```typescript jsx
...
import {
  TextFieldElement,
  FormContainer,
  useForm,
  useWatch,
} from 'react-hook-form-mui';

type FormInput = {
  name: string;
  email: string;
};

export const MyForm = () => {
  ...

  const defaultValues: FormInput = {
    name: 'John Doe',
    email: 'john@doe.com'
  };

  const formContext = useForm<FormInput>({
    defaultValues,
  });
  
  
  // Watching single field

  const name = useWatch({
    name: "name",
    control: formContext.control,
  });

  console.log('name: ', name) // name: John Doe;
  
  
  // Watching multiple fields

  const [name, email] = useWatch({
    name: ["name", "email"],
    control: formContext.control,
  });

  console.log('name: ', name) // name: John Doe;
  console.log('email: ', email) // email: john@doe.com;
  
  
  // Watching all fields

  const formValues = useWatch({
    control: formContext.control,
  });

  console.log('formValues: ', formValues) // formValues: { name: "John Doe", email: "john@doe.com"};

  ...
};
```

### Field Array

Field arrays enable dynamic addition and removal of input fields in forms, allowing for flexible user input of varying quantities, such as multiple email addresses or phone numbers. They are indexed for efficient management and fully integrated into the form's state for seamless data handling.

This example demos how field array works.

```typescript jsx
'use client';

import Button from '@mui/material/Button';
import {
  TextFieldElement,
  FormContainer,
  useForm,
  useFieldArray,
} from 'react-hook-form-mui';

type FormInput = {
  emails: { email: string }[];
};

export const MyForm = () => {
  const formContext = useForm<FormInput>({
    defaultValues: { emails: [{ email: '' }] },
  });
  const onSubmit = (data: FormInput) => console.log(data);

  const { fields, append, prepend, remove, swap, move, insert } = useFieldArray(
    {
      control: formContext.control,
      name: 'emails',
    }
  );

  return (
    <FormContainer formContext={formContext} onSuccess={onSubmit}>
      {fields.map((field, index) => {
        return (
          <div key={field.id}>
            <TextFieldElement name={`emails.${index}.email`} />
            <Button type="button" onClick={() => remove(index)}>
              Remove
            </Button>
          </div>
        );
      })}
      <Button type="button" onClick={() => append({ email: '' })}>
        Add Email
      </Button>
      <Button type="submit">Submit</Button>
    </FormContainer>
  );
};

```

![Field Array Demo](./form-field-array-demo.gif)
