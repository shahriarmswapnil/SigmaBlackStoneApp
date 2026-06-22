/**
 * UI component interface definitions for shared components.
 * These types define the configuration shapes for DataTable, InputTable,
 * ControlBar, FormBuilder, DetailPanel, and workbook navigation.
 */

import { ComponentType } from 'react';

/** Workbook configuration defining a top-level navigation unit */
export interface WorkbookConfig {
  id: string;
  name: string;
  tabs: TabConfig[];
}

/** Tab configuration within a workbook */
export interface TabConfig {
  id: string;
  label: string;
  component: ComponentType;
}

/** Column definition for DataTable and InputTable */
export interface ColumnDef {
  key: string;
  label: string;
  sortable?: boolean;
  format?: 'currency' | 'percentage' | 'date' | 'text';
  editable?: boolean;
}

/** Control configuration for ControlBar toolbar items */
export interface ControlConfig {
  type: 'dropdown' | 'datepicker' | 'text';
  field: string;
  label: string;
  options?: { value: string; label: string }[];
  placeholder?: string;
}

/** Field configuration for FormBuilder form fields */
export interface FieldConfig {
  name: string;
  label: string;
  type: 'text' | 'dropdown' | 'datepicker' | 'textarea';
  required?: boolean;
  maxLength?: number;
  options?: { value: string; label: string }[];
}

/** Action button for DetailPanel actions */
export interface ActionButton {
  label: string;
  variant: 'primary' | 'danger' | 'secondary';
  onClick: () => void;
  requiresComment?: boolean;
}

/** Detail field for DetailPanel display */
export interface DetailField {
  label: string;
  value: string | number;
  format?: 'currency' | 'percentage' | 'date' | 'text';
}
