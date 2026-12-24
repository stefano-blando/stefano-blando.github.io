/**
 * Where to reach Stefano and the profiles that identify the same person. One
 * list for the homepage contact page, the About page and the footer, so a
 * changed address changes everywhere at once.
 */
export const ORCID = '0009-0007-0523-6855';

export const CONTACT = {
  email: 'stefano.blando@santannapisa.it',
  cv: '/uploads/resume.pdf',
};

export const PROFILES = [
  { name: 'ORCID', url: `https://orcid.org/${ORCID}` },
  { name: 'Scholar', url: 'https://scholar.google.com/citations?user=dNbRRG0AAAAJ' },
  { name: 'GitHub', url: 'https://github.com/stefano-blando' },
  { name: 'LinkedIn', url: 'https://www.linkedin.com/in/stefano-blando/' },
];
