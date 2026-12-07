export const errorStates = {
  400: {
    title: 'We couldn’t open that request',
    description: 'Check the address or head back to the First Arch homepage.',
  },
  401: {
    title: 'Please sign in',
    description: 'Sign in to First Arch Admin to open this page.',
    action: { href: '/admin', label: 'Go to admin sign-in' },
  },
  403: {
    title: 'Access is restricted',
    description: 'This page requires permission. If you’re a site administrator, try signing in again.',
    action: { href: '/admin', label: 'Go to admin sign-in' },
  },
  404: {
    title: 'Page not found',
    description: 'This link may have changed. Head home to find our cleaning services or contact the First Arch team.',
  },
  429: {
    title: 'Too many requests',
    description: 'Please wait a moment before trying again.',
  },
  500: {
    title: 'Something went wrong',
    description: 'We couldn’t load this page. Try again, or contact us if you need help with a cleaning enquiry.',
  },
  503: {
    title: 'The site is temporarily unavailable',
    description: 'Please check back shortly. You can still call First Arch to ask about cleaning or an existing booking.',
    action: { href: 'tel:+2207693712', label: 'Call First Arch' },
  },
};

export const contactAction = { href: '/#contact', label: 'Contact us' };
