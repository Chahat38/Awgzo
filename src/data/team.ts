export interface TeamMember {
  id: string;
  index: string;
  name: string;
  role: string;
  bio: string;
  image?: string;
  links: {
    linkedin: string;
    instagram: string;
  };
}

export const AWGZO_TEAM: TeamMember[] = [
  {
    id: 'member-01',
    index: '01',
    name: 'Ahmad Waleed',
    role: 'Founder & CEO | XR Director',
    bio: 'Founder and CEO directing AR, VR and XR strategy and immersive product development.',
    image: '/images/team/ahmad-waleed-v2.webp',
    links: {
      linkedin: 'https://www.linkedin.com/company/awgzo/',
      instagram: 'https://www.instagram.com/awgzo/',
    },
  },
  {
    id: 'member-08',
    index: '08',
    name: 'Mian Behzad Nadeem',
    role: 'Co-Founder & Experience Designer',
    bio: 'Co-founder and experience designer shaping immersive AR, VR and WebXR experiences and creative direction.',
    image: '/images/team/mian-behzad-v2.webp',
    links: {
      linkedin: 'https://www.linkedin.com/company/awgzo/',
      instagram: 'https://www.instagram.com/awgzo/',
    },
  },
  {
    id: 'member-02',
    index: '02',
    name: 'Chahat',
    role: 'Lead Creative Developer (WebXR & 3D)',
    bio: 'Lead creative developer for WebXR and 3D experiences on the AWGZO site.',
    image: '/images/team/chahat-v2.webp',
    links: {
      linkedin: 'https://www.linkedin.com/company/awgzo/',
      instagram: 'https://www.instagram.com/awgzo/',
    },
  },
  {
    id: 'member-03',
    index: '03',
    name: 'Shawal Manzoor',
    role: 'Web Developer',
    bio: 'Web developer building responsive sites and e-commerce pages at AWGZO.',
    image: '/images/team/shawal-v2.webp',
    links: {
      linkedin: 'https://www.linkedin.com/company/awgzo/',
      instagram: 'https://www.instagram.com/awgzo/',
    },
  },
  {
    id: 'member-04',
    index: '04',
    name: 'Remsha',
    role: 'Web Developer',
    bio: 'Web developer turning designs into accessible, clean interfaces across devices.',
    image: '/images/team/remsha-v2.webp',
    links: {
      linkedin: 'https://www.linkedin.com/company/awgzo/',
      instagram: 'https://www.instagram.com/awgzo/',
    },
  },
  {
    id: 'member-05',
    index: '05',
    name: 'Fatima Huma',
    role: 'Digital Marketing Executive',
    bio: 'Digital marketing executive supporting campaigns and content for AR, VR and web services.',
    image: '/images/team/fatima-v2.webp',
    links: {
      linkedin: 'https://www.linkedin.com/company/awgzo/',
      instagram: 'https://www.instagram.com/awgzo/',
    },
  },
  {
    id: 'member-06',
    index: '06',
    name: 'Mohid',
    role: 'Lead Executive',
    bio: 'Lead executive finding and qualifying enquiries for AR, VR and web services.',
    image: '/images/team/mohid-v2.webp',
    links: {
      linkedin: 'https://www.linkedin.com/company/awgzo/',
      instagram: 'https://www.instagram.com/awgzo/',
    },
  },
  {
    id: 'member-07',
    index: '07',
    name: 'Saeed',
    role: 'SEO Executive',
    bio: 'SEO executive improving visibility for AR VR XR and web service pages.',
    image: '/images/team/saeed-v2.webp',
    links: {
      linkedin: 'https://www.linkedin.com/company/awgzo/',
      instagram: 'https://www.instagram.com/awgzo/',
    },
  },
];

export function getTeamMembers(): TeamMember[] {
  return AWGZO_TEAM;
}
