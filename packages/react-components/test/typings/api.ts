import type { LitElement } from 'lit';
import React, {
  type ComponentType,
  type DOMAttributes,
  type HTMLAttributes,
  type ReactElement,
  type ReactNode,
  type RefAttributes,
} from 'react';
import { ComboBox, type ComboBoxChangeEvent } from '../../src/ComboBox.js';
import { ConfirmDialog, type ConfirmDialogElement } from '../../src/ConfirmDialog.js';
import { ContextMenu, type ContextMenuItemData, type ContextMenuItemSelectedEvent } from '../../src/ContextMenu.js';
import { DatePicker, type DatePickerElement } from '../../src/DatePicker.js';
import { Dialog, type DialogElement } from '../../src/Dialog.js';
import { GridColumn, type GridColumnElement } from '../../src/GridColumn.js';
import { GridColumnGroup, type GridColumnGroupElement } from '../../src/GridColumnGroup.js';
import { GridFilterColumn } from '../../src/GridFilterColumn.js';
import { GridSelectionColumn } from '../../src/GridSelectionColumn.js';
import { GridSortColumn } from '../../src/GridSortColumn.js';
import { GridTreeColumn } from '../../src/GridTreeColumn.js';
import { LoginOverlay, type LoginOverlayElement } from '../../src/LoginOverlay.js';
import { Markdown, type MarkdownElement } from '../../src/Markdown.js';
import type { SubMenuItem } from '../../src/MenuBar.js';
import { MenuBar, type MenuBarItem, type MenuBarItemSelectedEvent } from '../../src/MenuBar.js';
import { MessageInput, type MessageInputElement, type MessageInputSubmitEvent } from '../../src/MessageInput.js';
import { Notification, type NotificationElement } from '../../src/Notification.js';
import { Popover, type PopoverElement } from '../../src/Popover.js';
import type { TabElement } from '../../src/Tab.js';
import { TabSheet, type TabSheetElement, TabSheetTab } from '../../src/TabSheet.js';
import { TextArea, type TextAreaChangeEvent, type TextAreaElement } from '../../src/TextArea.js';
import { TextField, type TextFieldElement } from '../../src/TextField.js';
import { TimePicker, type TimePickerChangeEvent } from '../../src/TimePicker.js';

const assertType = <TExpected>(value: TExpected) => value;
const assertOmitted = <C, T>(prop: keyof Omit<C, keyof T>) => prop;

const textFieldProps = React.createElement(TextField, {}).props;
type TextFieldProps = typeof textFieldProps;

type PartialTextFieldElement = Omit<
  Partial<TextFieldElement>,
  'draggable' | 'style' | 'translate' | 'children' | 'contentEditable' | 'part'
>;

assertType<PartialTextFieldElement>(textFieldProps);

// Assert that certain properties are present
assertType<PartialTextFieldElement['label']>(textFieldProps.label);
assertType<PartialTextFieldElement['value']>(textFieldProps.value);
assertType<PartialTextFieldElement['hidden']>(textFieldProps.hidden);
assertType<PartialTextFieldElement['slot']>(textFieldProps.slot);
assertType<PartialTextFieldElement['title']>(textFieldProps.title);
assertType<PartialTextFieldElement['id']>(textFieldProps.id);

assertType<HTMLAttributes<TextFieldElement>['className']>(textFieldProps.className);
assertType<HTMLAttributes<TextFieldElement>['style']>(textFieldProps.style);
assertType<HTMLAttributes<TextFieldElement>['children']>(textFieldProps.children);
assertType<HTMLAttributes<TextFieldElement>['aria-label']>(textFieldProps['aria-label']);

assertType<RefAttributes<TextFieldElement>['ref']>(textFieldProps.ref);

// Assert that certain HTMLElement properties are NOT present
assertOmitted<HTMLElement, TextFieldProps>('append');
assertOmitted<HTMLElement, TextFieldProps>('prepend');
assertOmitted<HTMLElement, TextFieldProps>('ariaLabel');

// Assert that certain LitElement properties are NOT present
assertOmitted<LitElement, TextFieldProps>('renderRoot');
assertOmitted<LitElement, TextFieldProps>('requestUpdate');
assertOmitted<LitElement, TextFieldProps>('addController');
assertOmitted<LitElement, TextFieldProps>('removeController');

const gridColumnProps = React.createElement(GridColumn, {}).props;
type GridColumnProps = typeof gridColumnProps;
assertType<GridColumnElement['hidden'] | undefined>(gridColumnProps.hidden);
assertType<GridColumnElement['autoWidth'] | undefined>(gridColumnProps.autoWidth);
assertType<GridColumnElement['label'] | undefined>(gridColumnProps.label);
assertType<GridColumnElement['hidingDisabled'] | undefined>(gridColumnProps.hidingDisabled);
assertType<HTMLAttributes<GridColumnElement>['id']>(gridColumnProps.id);
assertType<RefAttributes<GridColumnElement>['ref']>(gridColumnProps.ref);
assertType<HTMLAttributes<GridColumnElement>['className']>(gridColumnProps.className);
assertType<HTMLAttributes<GridColumnElement>['dangerouslySetInnerHTML']>(gridColumnProps.dangerouslySetInnerHTML);
assertType<HTMLAttributes<GridColumnElement>['slot']>(gridColumnProps.slot);
assertType<HTMLAttributes<GridColumnElement>['title']>(gridColumnProps.title);
assertType<ComponentType<Readonly<any>> | undefined | null>(gridColumnProps.children);

// Some omitted HTMLElement properties
assertOmitted<HTMLElement, GridColumnProps>('append');
assertOmitted<HTMLElement, GridColumnProps>('prepend');
assertOmitted<HTMLElement, GridColumnProps>('ariaLabel');

const gridColumnGroupProps = React.createElement(GridColumnGroup, {}).props;

assertType<DOMAttributes<GridColumnGroupElement>['children'] | undefined>(gridColumnGroupProps.children);
assertType<GridColumnGroupElement['label'] | undefined>(gridColumnGroupProps.label);

assertOmitted<GridColumnProps, GridColumnGroupElement>('renderer');

const gridTreeColumnProps = React.createElement(GridTreeColumn, {}).props;
type GridTreeColumnProps = typeof gridTreeColumnProps;

assertType<string | null | undefined>(gridTreeColumnProps.path);

assertOmitted<GridColumnProps, GridTreeColumnProps>('renderer');
assertOmitted<GridColumnProps, GridTreeColumnProps>('children');

const gridSortColumnProps = React.createElement(GridSortColumn, {}).props;
const gridFilterColumnProps = React.createElement(GridFilterColumn, {}).props;
const gridSelectionColumnProps = React.createElement(GridSelectionColumn, {}).props;

type AllColumnsProps = typeof gridColumnGroupProps &
  typeof gridColumnProps &
  typeof gridTreeColumnProps &
  typeof gridSortColumnProps &
  typeof gridFilterColumnProps &
  typeof gridSelectionColumnProps;

// Some omitted HTMLAttributes properties
assertOmitted<HTMLAttributes<GridColumnElement>, AllColumnsProps>('style');
assertOmitted<HTMLAttributes<GridColumnElement>, AllColumnsProps>('aria-label');
assertOmitted<HTMLAttributes<GridColumnElement>, AllColumnsProps>('contentEditable');
assertOmitted<HTMLAttributes<GridColumnElement>, AllColumnsProps>('translate');
assertOmitted<HTMLAttributes<GridColumnElement>, AllColumnsProps>('draggable');
assertOmitted<HTMLAttributes<GridColumnElement>, AllColumnsProps>('role');
assertOmitted<HTMLAttributes<GridColumnElement>, AllColumnsProps>('onClick');

const dialogProps = React.createElement(Dialog, {}).props;
type DialogProps = typeof dialogProps;

assertType<DialogElement['ariaLabel'] | undefined>(dialogProps['aria-label']);

assertType<DialogProps['footer']>(dialogProps.footer);
assertType<DialogProps['draggable']>(dialogProps.draggable);
assertType<DialogProps['resizable']>(dialogProps.resizable);

assertOmitted<HTMLAttributes<DialogElement>, DialogProps>('style');
assertOmitted<HTMLAttributes<DialogElement>, DialogProps>('contentEditable');
assertOmitted<HTMLAttributes<DialogElement>, DialogProps>('onClick');

const confirmDialogProps = React.createElement(ConfirmDialog, {}).props;
type ConfirmDialogProps = typeof confirmDialogProps;

assertType<ConfirmDialogElement['ariaLabel'] | undefined>(confirmDialogProps['aria-label']);

assertOmitted<HTMLAttributes<ConfirmDialogElement>, ConfirmDialogProps>('style');
assertOmitted<HTMLAttributes<ConfirmDialogElement>, ConfirmDialogProps>('contentEditable');
assertOmitted<HTMLAttributes<ConfirmDialogElement>, ConfirmDialogProps>('onClick');

const notificationProps = React.createElement(Notification, {}).props;
type NotificationProps = typeof notificationProps;

assertOmitted<HTMLAttributes<NotificationElement>, NotificationProps>('style');
assertOmitted<HTMLAttributes<NotificationElement>, NotificationProps>('contentEditable');
assertOmitted<HTMLAttributes<NotificationElement>, NotificationProps>('onClick');

const datePickerProps = React.createElement(DatePicker, {}).props;

const datePickerOnChange: typeof datePickerProps.onChange = (event) => {
  assertType<DatePickerElement['value']>(event.target.value);
};

const comboBoxProps = React.createElement(ComboBox, {}).props;

assertType<typeof comboBoxProps.onChange>((_event: ComboBoxChangeEvent<any>) => {});

const messageInputProps = React.createElement(MessageInput, {}).props;

const messageInputOnSubmit: typeof messageInputProps.onSubmit = (event) => {
  assertType<MessageInputElement['value']>(event.detail.value);
};

assertType<typeof messageInputProps.onSubmit>((_event: MessageInputSubmitEvent) => {});

const textAreaProps = React.createElement(TextArea, {}).props;

assertType<typeof textAreaProps.onChange>((_event: TextAreaChangeEvent) => {});

const textAreaOnChange: typeof textAreaProps.onChange = (event) => {
  assertType<TextAreaElement['value']>(event.target.value);
};

const timePickerProps = React.createElement(TimePicker, {}).props;

assertType<typeof timePickerProps.onChange>((_event: TimePickerChangeEvent) => {});

const loginOverlayProps = React.createElement(LoginOverlay, {}).props;

assertType<LoginOverlayElement['autofocus'] | undefined>(loginOverlayProps.autofocus);
type LoginOverlayProps = typeof loginOverlayProps;

assertType<string | undefined>(loginOverlayProps.title);
assertOmitted<HTMLAttributes<LoginOverlayElement>, LoginOverlayProps>('style');
assertOmitted<HTMLAttributes<LoginOverlayElement>, LoginOverlayProps>('contentEditable');
assertOmitted<HTMLAttributes<LoginOverlayElement>, LoginOverlayProps>('onClick');

const contextMenuProps = React.createElement(ContextMenu, {}).props;

assertType<ReactElement | string | undefined>(contextMenuProps.items![0].component);
assertType<ContextMenuItemData[]>(contextMenuProps.items!);
const contextMenuOnItemSelected: typeof contextMenuProps.onItemSelected = (event) => {
  assertType<ContextMenuItemSelectedEvent>(event);
  assertType<ContextMenuItemData>(event.detail.value);
};
assertType<typeof contextMenuProps.onItemSelected>(contextMenuOnItemSelected);

type CustomContextMenuItem = ContextMenuItemData<{ value: string }>;

const narrowedContextMenuProps = React.createElement(ContextMenu<CustomContextMenuItem>, {}).props;
assertType<CustomContextMenuItem[] | undefined>(narrowedContextMenuProps.items);
assertType<CustomContextMenuItem[] | undefined>(narrowedContextMenuProps.items![0].children);

const narrowedContextMenuOnItemSelected: typeof narrowedContextMenuProps.onItemSelected = (event) => {
  assertType<CustomContextMenuItem>(event.detail.value);
};
assertType<typeof narrowedContextMenuProps.onItemSelected>(narrowedContextMenuOnItemSelected);

const menuBarProps = React.createElement(MenuBar, {}).props;
assertType<ReactElement | string | undefined>(menuBarProps.items![0].component);
assertType<MenuBarItem[] | undefined>(menuBarProps.items);
assertType<boolean | undefined>(menuBarProps.items![0].children![0].checked);
assertOmitted<SubMenuItem, MenuBarItem>('checked');
assertType<SubMenuItem[] | undefined>(menuBarProps.items![0].children);
const menuBarOnItemSelected: typeof menuBarProps.onItemSelected = (event) => {
  assertType<MenuBarItemSelectedEvent>(event);
  assertType<MenuBarItem>(event.detail.value);
};
assertType<typeof menuBarProps.onItemSelected>(menuBarOnItemSelected);

type CustomMenuBarItem = MenuBarItem<{ value: string }>;

const narrowedMenuBarProps = React.createElement(MenuBar<CustomMenuBarItem>, {}).props;
assertType<CustomMenuBarItem[] | undefined>(narrowedMenuBarProps.items);
assertType<CustomMenuBarItem[] | undefined>(narrowedMenuBarProps.items![0].children);

const narrowedMenuBarOnItemSelected: typeof narrowedMenuBarProps.onItemSelected = (event) => {
  assertType<CustomMenuBarItem>(event.detail.value);
};
assertType<typeof narrowedMenuBarProps.onItemSelected>(narrowedMenuBarOnItemSelected);

const popoverProps = React.createElement(Popover, {}).props;
type PopoverProps = typeof popoverProps;

assertOmitted<HTMLAttributes<PopoverElement>, PopoverProps>('style');
assertOmitted<HTMLAttributes<PopoverElement>, PopoverProps>('contentEditable');
assertOmitted<HTMLAttributes<PopoverElement>, PopoverProps>('onClick');

const tabSheetProps = React.createElement(TabSheet, {}).props;
type TabSheetProps = typeof tabSheetProps;
assertType<number | null | undefined>(tabSheetProps.selected);
assertType<HTMLAttributes<TabSheetElement>['children']>(tabSheetProps.children);
assertType<TabSheetElement['hidden'] | undefined>(tabSheetProps.hidden);
assertType<HTMLAttributes<TabSheetElement>['aria-label']>(tabSheetProps['aria-label']);
assertOmitted<TabSheetElement, TabSheetProps>('items');

const tabSheetTabProps = React.createElement(TabSheetTab, {}).props;
type TabSheetTabProps = typeof tabSheetTabProps;
assertType<ReactNode>(tabSheetTabProps.label);
assertType<ReactNode>(tabSheetTabProps.children);
assertType<string | undefined>(tabSheetTabProps.id);
assertType<string | undefined>(tabSheetTabProps['aria-label']);
assertType<boolean | undefined>(tabSheetTabProps.disabled);
assertOmitted<TabElement, TabSheetTabProps>('value');
assertOmitted<TabElement, TabSheetTabProps>('selected');

const markdownProps = React.createElement(Markdown, {}).props;
type MarkdownProps = typeof markdownProps;
assertType<string | null | undefined>(markdownProps.children);
assertOmitted<MarkdownElement, MarkdownProps>('content');
