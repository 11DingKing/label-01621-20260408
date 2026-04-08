import React from 'react';

export const Prism = ({ children }: { children?: React.ReactNode }) => (
  <pre data-testid="syntax-highlighter">{children}</pre>
);

export const Light = Prism;

export default Prism;
