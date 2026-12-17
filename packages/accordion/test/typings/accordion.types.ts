import '../../vaadin-accordion.js';
import type { LitElement } from 'lit';
import type { AccordionItemsChangedEvent, AccordionOpenedChangedEvent } from '../../vaadin-accordion.js';
import type { AccordionPanel, AccordionPanelOpenedChangedEvent } from '../../vaadin-accordion-panel';

const assertType = <TExpected>(actual: TExpected) => actual;

const accordion = document.createElement('vaadin-accordion');
assertType<LitElement>(accordion);

accordion.opened = null;

assertType<number | null | undefined>(accordion.headingLevel);

accordion.addEventListener('opened-changed', (event) => {
  assertType<AccordionOpenedChangedEvent>(event);
  assertType<number | null>(event.detail.value);
});

accordion.addEventListener('items-changed', (event) => {
  assertType<AccordionItemsChangedEvent>(event);
  assertType<AccordionPanel[]>(event.detail.value);
});

const panel = document.createElement('vaadin-accordion-panel');
assertType<LitElement>(panel);

assertType<string | null | undefined>(panel.summary);

panel.addEventListener('opened-changed', (event) => {
  assertType<AccordionPanelOpenedChangedEvent>(event);
  assertType<boolean>(event.detail.value);
});
