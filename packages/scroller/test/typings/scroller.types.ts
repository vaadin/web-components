import '../../vaadin-scroller.js';
import type { LitElement } from 'lit';
import type { Scroller } from '../../vaadin-scroller.js';

const assertType = <TExpected>(actual: TExpected) => actual;

const scroller = document.createElement('vaadin-scroller');
assertType<LitElement>(scroller);

assertType<Scroller>(scroller);

assertType<number>(scroller.tabindex);
