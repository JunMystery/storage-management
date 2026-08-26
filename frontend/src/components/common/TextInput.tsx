import React from 'react';
import { uiStyles } from '../../theme';

interface TextInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  icon?: React.ReactNode;
  hasError?: boolean;
  isMono?: boolean;
  inputSize?: 'sm' | 'md';
}

export const TextInput: React.FC<TextInputProps> = ({
  icon,
  hasError = false,
  isMono = false,
  inputSize = 'sm',
  className = '',
  ...props
}) => {
  if (icon) {
    return (
      <div className="relative w-full">
        <div className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none">
          {icon}
        </div>
        <input
          className={`${uiStyles.input({ hasError, isMono, size: inputSize })} pl-9 ${className}`}
          {...props}
        />
      </div>
    );
  }

  return (
    <input
      className={`${uiStyles.input({ hasError, isMono, size: inputSize })} ${className}`}
      {...props}
    />
  );
};
