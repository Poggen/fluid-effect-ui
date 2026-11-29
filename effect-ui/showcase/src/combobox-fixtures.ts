/* @license Adapted from Fluid Functionalism 1f716642. MIT. See NOTICE. */
export const comboboxComponents = [
  'Accordion',
  'Badge',
  'Button',
  'Card',
  'CheckboxGroup',
  'ColorPicker',
  'Combobox',
  'Dialog',
  'Dropdown',
  'InputGroup',
  'RadioGroup',
  'Select',
  'Sidebar',
  'Slider',
  'Switch',
  'Table',
  'Tabs',
].map((label) => ({
  value: label.replace(/([a-z])([A-Z])/g, '$1-$2').toLowerCase(),
  label,
}))
