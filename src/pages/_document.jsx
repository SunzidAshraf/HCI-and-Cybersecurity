import { Html, Head, Main, NextScript } from 'next/document';

export default function Document() {
  return (
    <Html lang="bn" translate="no" className="notranslate">
      <Head>
        <meta name="google" content="notranslate" />
      </Head>
      <body className="notranslate" translate="no">
        <Main />
        <NextScript />
      </body>
    </Html>
  );
}
