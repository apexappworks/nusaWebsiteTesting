import { getRequestConfig } from 'next-intl/server';
import { unstable_setRequestLocale } from 'next-intl/server';

export default getRequestConfig(async ({ requestLocale }) => {
  const locale = (await requestLocale) || 'en';
  
  return {
    locale,
    messages: (await import(`./lib/i18n/messages.${locale}.json`)).default,
  };
});
