import React from 'react';
import { ComboBox, ComboBoxOption } from './ComboBox';

export interface SelectOption extends ComboBoxOption {}

export interface SelectProps {
  options: SelectOption[];
  value: string;
  onChange: (e: React.ChangeEvent<HTMLSelectElement> | any) => void;
  selectSize?: 'sm' | 'md';
  icon?: React.ReactNode;
  placeholder?: string;
  searchPlaceholder?: string;
  className?: string;
  disabled?: boolean;
  allowClear?: boolean;
  searchable?: boolean;
  name?: string;
  id?: string;
  required?: boolean;
}

export const Select: React.FC<SelectProps> = ({
  options,
  value,
  onChange,
  selectSize = 'sm',
  icon,
  placeholder,
  searchPlaceholder,
  className = '',
  disabled = false,
  allowClear = false,
  searchable = true,
  name,
  id,
  required,
}) => {
  const handleChange = (val: string) => {
    if (typeof onChange === 'function') {
      // Simulate standard event object for React compatibility
      onChange({
        target: { value: val, name },
        currentTarget: { value: val, name },
      } as React.ChangeEvent<HTMLSelectElement>);
    }
  };

  return (
    <ComboBox
      options={options}
      value={value}
      onChange={handleChange}
      size={selectSize}
      icon={icon}
      placeholder={placeholder}
      searchPlaceholder={searchPlaceholder}
      className={className}
      disabled={disabled}
      allowClear={allowClear}
      searchable={searchable}
      name={name}
      id={id}
      required={required}
    />
  );
};
