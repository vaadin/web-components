import '../../vaadin-view-layout.js';
import type { Scroller } from '@vaadin/scroller/src/vaadin-scroller.js';
import type { ViewLayout } from '../../vaadin-view-layout.js';

const assertType = <TExpected>(actual: TExpected) => actual;

const layout = document.createElement('vaadin-view-layout');

assertType<ViewLayout>(layout);
assertType<Scroller>(layout);
assertType<string | null | undefined>(layout.scrollDirection);
