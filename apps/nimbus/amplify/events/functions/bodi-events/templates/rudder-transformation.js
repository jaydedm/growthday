/*
 * Custom transformation for BODi events received from API gateway.
 *
 * name: BODi Transformation
 * description: Simple transformation for BODi events
 */
export function transformEvent(event, metadata) {
  const updatedEvent = event;
  const { properties } = event;

  if (properties) {
    updatedEvent.event = properties.event;
    updatedEvent.userId = properties.userId;
  }

  return updatedEvent;
}
