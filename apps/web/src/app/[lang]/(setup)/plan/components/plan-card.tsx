'use client';

import { Trans } from '@lingui/macro';
import { useLingui } from '@lingui/react';
import Divider from '@mui/material/Divider';
import Typography from '@mui/material/Typography';
import { FormContainer, TextFieldElement } from 'react-hook-form-mui';
import { planData } from './plan-data';
import Stack from '@mui/material/Stack';
import { Fragment, SyntheticEvent, useEffect, useState } from 'react';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Box from '@mui/material/Box';
import Tab, { tabClasses } from '@mui/material/Tab';
import { tabsClasses } from '@mui/material/Tabs';
import TabContext from '@mui/lab/TabContext';
import TabList from '@mui/lab/TabList';
import TabPanel from '@mui/lab/TabPanel';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import RadioButtonCheckedIcon from '@mui/icons-material/RadioButtonChecked';
import RadioButtonUncheckedIcon from '@mui/icons-material/RadioButtonUnchecked';

export function PlanCard() {
  const { i18n } = useLingui();
  const [value, setValue] = useState(planData[0].id);

  const handleChangeTab = (event: SyntheticEvent, newValue: string) => {
    const newPlan = planData.find((plan) => plan.id === newValue)!;
    analytics.track('Click', {
      element_id: `plan-select-${newPlan.id}`,
      type: 'BUTTON',
      name: newPlan.title,
    });
    setValue(newValue);
  };

  const handleBuySubscription = () => {
    analytics.track('Click', {
      element_id: 'buy-subscription-button',
      type: 'BUTTON',
      name: 'Start Free Trial',
    });
  };

  useEffect(() => {
    const newPlan = planData.find((plan) => plan.id === value)!;
    analytics.track('Element Visible', {
      element_id: `plan-content-${newPlan.id}`,
      type: 'TABS',
      name: newPlan.title,
    });
  }, [value]);

  return (
    <Card
      sx={{
        boxShadow: { xs: 0, sm: 2 },
      }}
    >
      <CardContent sx={{ padding: { xs: 0, sm: 2, md: 3 } }}>
        <Stack direction="column" spacing={3}>
          <Box
            sx={{
              border: 1,
              borderColor: 'divider',
              borderRadius: 1,
              overflow: 'hidden',
            }}
          >
            <TabContext value={value}>
              <TabList
                sx={{
                  [`.${tabsClasses.indicator}`]: { display: 'none' },
                  [`.${tabsClasses.flexContainer}`]: { flexWrap: 'wrap' },
                }}
                variant="fullWidth"
                onChange={handleChangeTab}
              >
                {planData.map(({ id, title, titleSuffix, subTitle }) => (
                  <Tab
                    id={`plan-select-${id}`}
                    data-testid={`plan-select-${id}`}
                    disableRipple
                    sx={{
                      alignItems: 'flex-start',
                      textAlign: 'left',
                      [`&:not(.${tabClasses.selected})`]: {
                        backgroundColor: 'background.default',
                      },
                      flex: {
                        xs: '1 0 auto',
                        sm: '1 1 0',
                      },
                    }}
                    key={id}
                    value={id}
                    label={
                      <Stack spacing={0} direction="column">
                        {value === id ? (
                          <RadioButtonCheckedIcon
                            sx={{ ml: '-3px', mb: 0.5 }}
                          />
                        ) : (
                          <RadioButtonUncheckedIcon
                            sx={{ ml: '-3px', mb: 0.5 }}
                          />
                        )}
                        <Typography fontWeight={600} color="text.primary">
                          {title} {titleSuffix}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          {subTitle}
                        </Typography>
                      </Stack>
                    }
                  />
                ))}
              </TabList>
              {planData.map(({ id, description }) => (
                <TabPanel
                  id={`plan-content-${id}`}
                  data-testid={`plan-content-${id}`}
                  sx={{ p: 2 }}
                  value={id}
                  key={id}
                >
                  <List dense>
                    {description.map((content, index) => (
                      <Fragment key={index}>
                        {index !== 0 && <Divider />}
                        <ListItem alignItems="flex-start">
                          <ListItemIcon>
                            <CheckCircleIcon color="success" />
                          </ListItemIcon>
                          <ListItemText primary={content} />
                        </ListItem>
                      </Fragment>
                    ))}
                  </List>
                </TabPanel>
              ))}
            </TabContext>
          </Box>
          <FormContainer>
            <Stack direction="column" spacing={3}>
              <TextFieldElement
                placeholder={i18n.t('setup.email-placeholder')}
                name="email"
              />
              <TextFieldElement
                placeholder={i18n.t('setup.credit-card-placeholder')}
                name="creditCard"
              />
            </Stack>
          </FormContainer>
          <Button
            id="buy-subscription-button"
            data-testid="buy-subscription-button"
            href="/profile"
            size="large"
            fullWidth
            onClick={handleBuySubscription}
          >
            <Trans id="setup.free-trail-cta">Start Free Trial</Trans>
          </Button>
        </Stack>
      </CardContent>
    </Card>
  );
}
