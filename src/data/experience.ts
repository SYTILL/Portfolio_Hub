// Paid work, shown in its own section after the projects. Facts from the tools' own code and files.
export interface Job {
  company: string;
  where: string;
  role: string;
  period: string;
  about: string;
  points: string[];
  stack: string[];
  /** Code for the work, shown under the tags (repos must be public). */
  links?: [label: string, url: string][];
}

export const EXPERIENCE: Job[] = [
  {
    company: 'WIDELOOK',
    where: 'South Korea',
    role: 'Freelance Software Developer',
    period: 'Aug 2021; Jul 2024 – Dec 2024',
    about: 'An e-commerce reseller selling across Korean online marketplaces.',
    points: [
      '**5 Python tools** used in daily operations, cutting tasks that took 2–3 hours to about 5 minutes',
      '**Bulk image replacement** on a multi-marketplace listing service, from a desktop app',
      '**Competitor research**: best-selling products scraped into Excel with images',
      '**Image server move**: product pages rewritten across 3 Korean marketplaces',
    ],
    stack: ['Python', 'Selenium', 'Playwright', 'Tkinter', 'openpyxl'],
    links: [['GitHub', 'https://github.com/SYTILL/widelook-automation-tools']],
  },
];
