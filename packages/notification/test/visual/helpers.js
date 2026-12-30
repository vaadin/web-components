import { oneEvent } from '@vaadin/testing-helpers';

/**
 * Close the notification, finish its closing animation and wait until
 * the card is removed, so that it does not appear in the next test.
 */
export async function closeNotification(notification) {
  const closed = oneEvent(notification, 'closed');
  notification.opened = false;
  const card = document.querySelector('vaadin-notification-card');
  card.getAnimations().forEach((animation) => animation.finish());
  await closed;
}
