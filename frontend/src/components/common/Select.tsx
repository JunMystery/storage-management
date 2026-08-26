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
  className?: string;
  disabled?: boolean;
  allowClear?: boolean;
  name?: string;
  id?: string;
}

export const Select: React.FC<SelectProps> = ({
  options,
  value,
  onChange,
  selectSize = 'sm',
  icon,
  placeholder,
  className = '',
  disabled = false,
  allowClear = false,
  name,
  id,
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
      className={className}
      disabled={disabled}
      allowClear={allowClear}
      name={name}
      id={id}
    />
  );
};
