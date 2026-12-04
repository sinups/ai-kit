import React, { useState } from 'react';
import { cx } from '../utils/cx';
import { isSafeMediaUrl } from '../utils/safe-url';
import { getSourceSite } from './sources';
import type { Source } from './types';
import classes from './SourceFavicon.module.css';

export function SourceFavicon({ source, className }: { source: Source; className?: string }) {
  const rootClass = cx(classes.favicon, className);
  const [failed, setFailed] = useState(false);
  const { icon } = source;
  if (typeof icon === 'string' && isSafeMediaUrl(icon) && !failed) {
    return (
      <span className={rootClass} aria-hidden="true">
        <img className={classes.image} src={icon} alt="" onError={() => setFailed(true)} />
      </span>
    );
  }
  if (icon && typeof icon !== 'string') {
    return (
      <span className={rootClass} aria-hidden="true">
        {icon}
      </span>
    );
  }
  return (
    <span className={rootClass} data-letter aria-hidden="true">
      {getSourceSite(source).trim().charAt(0).toUpperCase()}
    </span>
  );
}
