import { ScrollViewStyleReset } from 'expo-router/html';
import type { PropsWithChildren } from 'react';

export default function Root({ children }: PropsWithChildren) {
  return (
    <html lang="pt-BR">
      <head>
        <meta charSet="utf-8" />
        <meta httpEquiv="X-UA-Compatible" content="IE=edge" />
        <meta
          name="viewport"
          content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover"
        />
        <link rel="manifest" href="/manifest.json" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
        <meta name="theme-color" content="#121214" />

        <ScrollViewStyleReset />

        <style dangerouslySetInnerHTML={{ __html: `
          html {
            background-color: #121214 !important;
            min-height: 100dvh;
          }
          body, #root {
            background-color: #121214 !important;
            min-height: 100dvh;
            margin: 0;
            padding: 0;
          }
        ` }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
