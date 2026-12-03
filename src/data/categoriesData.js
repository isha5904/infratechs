import { softwareTools } from './softwareData.js';
import { blogPosts } from './blogData.js';

const baseCategories = [
  {
    id: 'data-recovery',
    slug: 'data-recovery',
    title: 'Data Recovery',
    shortDescription: 'Utilities and file recovery software for restoring lost partitions, accidentally deleted files, and damaged storage media.',
    iconName: 'Database',
    color: 'emerald'
  },
  {
    id: 'backup',
    slug: 'backup',
    title: 'Backup & Data Protection',
    shortDescription: 'Disk imaging, differential backup tools, and automated local & cloud backup systems for complete workstation security.',
    iconName: 'HardDrive',
    color: 'sky'
  },
  {
    id: 'mobile',
    slug: 'mobile',
    title: 'Mobile Utilities',
    shortDescription: 'Device management, cross-platform Android/iOS data migration, backup, and desktop synchronizers.',
    iconName: 'Smartphone',
    color: 'indigo'
  },
  {
    id: 'pdf',
    slug: 'pdf',
    title: 'PDF & Document Tools',
    shortDescription: 'Desktop and web-based PDF editors, OCR scanners, converters, and form management software.',
    iconName: 'FileText',
    color: 'rose'
  },
  {
    id: 'security',
    slug: 'security',
    title: 'Security & Privacy',
    shortDescription: 'Open-source password vaults, anti-malware scanners, and software evaluation guides for workstation security.',
    iconName: 'Shield',
    color: 'amber'
  },
  {
    id: 'productivity',
    slug: 'productivity',
    title: 'Productivity Software',
    shortDescription: 'Local-first Markdown knowledge bases, open-source office suites, and workflow applications with zero subscription lock-in.',
    iconName: 'Sparkles',
    color: 'purple'
  },
  {
    id: 'file-management',
    slug: 'file-management',
    title: 'File Management & PC Utilities',
    shortDescription: 'Disk cleaners, system optimizers, cache managers, and file archivers for Windows workstations.',
    iconName: 'Cpu',
    color: 'cyan'
  },
  {
    id: 'developer-tools',
    slug: 'developer-tools',
    title: 'Developer Tools',
    shortDescription: 'Cloud compute infrastructure, SaaS architecture blueprints, and engineering guides for technical teams.',
    iconName: 'Terminal',
    color: 'blue'
  }
];

export const publishedCategories = baseCategories.map((cat) => {
  const toolCount = softwareTools.filter((t) => t.category === cat.id).length;
  const guideCount = blogPosts.filter((p) => p.category === cat.id).length;
  return {
    ...cat,
    count: `${toolCount} ${toolCount === 1 ? 'Tool' : 'Tools'} • ${guideCount} ${guideCount === 1 ? 'Guide' : 'Guides'}`
  };
});
