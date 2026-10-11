/* @web/test-runner snapshot v1 */
export const snapshots = {};

snapshots["vaadin-checkbox-group default"] = 
`- group "Toppings":
  - text: Toppings
  - checkbox "Cheese" [checked=false]
  - text: Cheese
  - checkbox "Ham" [checked=false]
  - text: Ham
  - checkbox "Olives" [checked=false]
  - text: Olives`;
/* end snapshot vaadin-checkbox-group default */

snapshots["vaadin-checkbox-group value"] = 
`- group "Toppings":
  - text: Toppings
  - checkbox "Cheese" [checked]
  - text: Cheese
  - checkbox "Ham" [checked=false]
  - text: Ham
  - checkbox "Olives" [checked]
  - text: Olives`;
/* end snapshot vaadin-checkbox-group value */

snapshots["vaadin-checkbox-group disabled"] = 
`- group "Toppings" [disabled]:
  - text: Toppings
  - checkbox "Cheese" [disabled, checked=false]
  - text: Cheese
  - checkbox "Ham" [disabled, checked=false]
  - text: Ham
  - checkbox "Olives" [disabled, checked=false]
  - text: Olives`;
/* end snapshot vaadin-checkbox-group disabled */

snapshots["vaadin-checkbox-group readonly"] = 
`- group "Toppings":
  - text: Toppings
  - checkbox "Cheese" [checked=false]
  - text: Cheese
  - checkbox "Ham" [checked=false]
  - text: Ham
  - checkbox "Olives" [checked=false]
  - text: Olives`;
/* end snapshot vaadin-checkbox-group readonly */

snapshots["vaadin-checkbox-group required"] = 
`- group "Toppings":
  - text: Toppings
  - checkbox "Cheese" [checked=false]
  - text: Cheese
  - checkbox "Ham" [checked=false]
  - text: Ham
  - checkbox "Olives" [checked=false]
  - text: Olives`;
/* end snapshot vaadin-checkbox-group required */

snapshots["vaadin-checkbox-group helper"] = 
`- group "Toppings":
  - /description: Choose up to two
  - text: Toppings
  - checkbox "Cheese" [checked=false]
  - text: Cheese
  - checkbox "Ham" [checked=false]
  - text: Ham
  - checkbox "Olives" [checked=false]
  - text: Olives
  - text: Choose up to two`;
/* end snapshot vaadin-checkbox-group helper */

snapshots["vaadin-checkbox-group error"] = 
`- group "Toppings":
  - /description: Choose at least one
  - text: Toppings
  - checkbox "Cheese" [checked=false]
  - text: Cheese
  - checkbox "Ham" [checked=false]
  - text: Ham
  - checkbox "Olives" [checked=false]
  - text: Olives
  - text: Choose at least one`;
/* end snapshot vaadin-checkbox-group error */

