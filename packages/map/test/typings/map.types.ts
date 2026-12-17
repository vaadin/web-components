import '../../vaadin-map.js';
import type { LitElement } from 'lit';
import type Map from 'ol/Map.js';

const assertType = <TExpected>(actual: TExpected) => actual;

const map = document.createElement('vaadin-map');
assertType<LitElement>(map);

// Should expose OL map instance
assertType<Map>(map.configuration);
