import React from 'react';
import { Button, type ButtonProps } from '@mantine/core';
import { IconPlus } from '@tabler/icons-react';
import { cx } from '../../utils/cx';
import classes from './EntityList.module.css';

export type EntityListCreateButtonProps = ButtonProps &
  Omit<React.ComponentPropsWithoutRef<'button'>, keyof ButtonProps>;

export function EntityListCreateButton({
  variant = 'light',
  leftSection = <IconPlus size={14} />,
  className,
  ...props
}: EntityListCreateButtonProps) {
  return (
    <Button
      {...props}
      variant={variant}
      leftSection={leftSection}
      data-part="create"
      className={cx(classes.create, className)}
    />
  );
}

EntityListCreateButton.displayName = 'EntityListCreateButton';
