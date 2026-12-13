/** Portfolio content grounded in docs/RESEARCH_BRIEF.md and linked local assets. */

export interface ProjectEvidence {
  id: string;
  title: string;
  subtitle: string;
  category: 'AI & Machine Learning' | 'Quantitative Analytics' | 'Cloud Infrastructure' | 'Data Intelligence' | 'Creative 3D Systems';
  tags: string[];
  summary: string;
  problem: string;
  solution: string;
  stack: string[];
  verifiedMetrics?: { label: string; value: string }[];
  repoUrl: string;
  liveUrl?: string;
  screenshot?: string;
  status: 'VERIFIED_CODE_REPO' | 'VERIFIED_RESUME' | 'COLLABORATIVE_CREDIT';
  statusLabel: string;
  cautionNotice?: string;
  isCollaborativeCredit?: boolean;
}

export interface CredentialItem {
  id: string;
  title: string;
  issuer: string;
  date: string;
  tier: 'PRO_CERTIFICATION' | 'SPECIALIZED_TRAINING' | 'ENTERPRISE_SIMULATION';
  credentialUrl?: string;
  fileUrl?: string;
  status: 'VERIFIED_CERTIFICATE' | 'DOCUMENTED_TRAINING' | 'JOB_SIMULATION';
  details: string;
  cautionNotice?: string;
}

export interface SportTitle {
  sport: string;
  championshipCount: string;
  statusNote: string;
  leadership: string;
  verifiedEventDetails?: string;
}

export const PROFILE_DATA = {
  identity: {
    name: 'Satyam Kumar Singh',
    tagline: 'AI/ML Engineering • 4× National Champion • Mathematics Mentor',
    headline: 'Engineering, sport, and the mathematics that connects them.',
    bio: 'B.Tech Computer Science and Engineering (AI & ML) student building Python, machine learning, data analysis, and cloud projects alongside mathematics mentoring.',
    location: 'Uttar Pradesh, India',
    email: '',
    github: 'https://github.com/satyamkr11',
    linkedin: 'https://www.linkedin.com/in/satyam-kumar-singh-439225303',
    portrait: '',
    resumePdf: '',
    statusAvailability: 'Connect about AI/ML, software projects, and mathematics mentoring.',
  },
  education: {
    degree: 'B.Tech in Computer Science & Engineering (Artificial Intelligence and Machine Learning)',
    institution: '',
    timeline: '',
    cgpa: '',
    cgpaNote: '',
    highSchoolRecord: '',
    coreCoursework: [] as string[],
  },
  athletics: {
    headline: '2× National Table Tennis Champion • 2× National Football Champion',
    userReportedNotice: 'The two national titles in each sport are reported by Satyam.',
    titles: [
      {
        sport: 'Table Tennis',
        championshipCount: '2× National Champion',
        statusNote: 'Two national titles reported by Satyam.',
        leadership: 'National-level table tennis athlete.',
      },
      {
        sport: 'Football',
        championshipCount: '2× National Champion',
        statusNote: 'Two national titles reported by Satyam.',
        leadership: 'National-level football athlete.',
      },
    ] as SportTitle[],
    galleryPhotos: [] as { url: string; caption: string; alt: string }[],
    ethos: 'Competitive sport alongside engineering studies.',
  },
  mentoring: {
    role: 'Independent Mathematics Mentor & Academic Tutor',
    tenure: 'Independent mathematics mentor',
    gradeCoverage: 'Currently teaching Classes 8–10. Previously taught Classes 11–12.',
    cohortScale: '',
    privacyNotice: 'Student records are private.',
    pillars: [
      { title: 'Mathematics mentoring', description: 'Independent mathematics tutoring and mentoring.' },
      { title: 'Classes 8–10', description: 'Current teaching focus, as updated by Satyam.' },
    ],
  },
  projects: [
    {
      id: 'gold-contract-radar',
      title: 'Gold Contract Radar',
      subtitle: 'MCX Gold Contract Analysis',
      category: 'Quantitative Analytics',
      tags: ['Python', 'Streamlit', 'Quantitative Analysis', 'GitHub Actions', 'Pytest'],
      summary: 'Python and Streamlit tool for comparing MCX gold contracts using normalized prices, liquidity, estimated costs, rolling Z-scores, and time-aware backtests.',
      problem: 'Compare relative value across gold contracts while considering liquidity and costs.',
      solution: 'Combines normalized contract comparisons, rolling Z-score analysis, and walk-forward historical backtests. The repository includes Python tests and a GitHub Actions testing workflow.',
      stack: ['Python', 'Streamlit', 'Pytest', 'GitHub Actions'],
      verifiedMetrics: [
        { label: 'Analysis', value: 'Rolling Z-scores' },
        { label: 'Historical evaluation', value: 'No completed trades in the reviewed run' },
        { label: 'Testing', value: 'Python tests and CI workflow' },
      ],
      repoUrl: 'https://github.com/satyamkr11/gold-contract-radar',
      status: 'VERIFIED_CODE_REPO',
      statusLabel: 'Repository documented in research brief',
      cautionNotice: 'No trades completed in the reviewed historical run, so performance and profitability could not be assessed. A research tool, not a trading recommendation.',
    },
    {
      id: 'telco-churn-prediction',
      title: 'Customer Churn Modeling',
      subtitle: 'IBM Telco Customer Churn',
      category: 'AI & Machine Learning',
      tags: ['Python', 'Scikit-Learn', 'Classification', 'Logistic Regression', 'Random Forest'],
      summary: 'IBM Telco churn modeling with stratified validation and a threshold set before final testing. The selected random forest reached 0.8406 ROC-AUC on a 1,412-customer holdout.',
      problem: 'Explore which customer attributes help classify churn on the IBM Telco dataset.',
      solution: 'Compares supervised classifiers using stratified validation, selects a threshold on development data, and evaluates the selected model on an untouched test set.',
      stack: ['Python', 'Scikit-Learn'],
      verifiedMetrics: [
        { label: 'Holdout ROC-AUC', value: '0.8406' },
        { label: 'Holdout rows', value: '1,412' },
      ],
      repoUrl: 'https://github.com/satyamkr11/thiranex-task-2-predictive-modeling',
      status: 'VERIFIED_CODE_REPO',
      statusLabel: 'Repository benchmark results',
    },
    {
      id: 'retail-sales-prediction',
      title: 'Retail Sales Prediction',
      subtitle: 'Next-day Gross Retail Sales',
      category: 'AI & Machine Learning',
      tags: ['Python', 'Random Forest', 'Regression', 'Chronological Split'],
      summary: 'One-day-ahead gross retail sales forecasting on UCI Online Retail data. On 69 held-out days, random forest MAE was £11,660.56 versus £12,292.68 for the weekly naive baseline, a 5.1% reduction.',
      problem: 'Evaluate daily revenue prediction while respecting the order of observations.',
      solution: 'Uses lagged sales and calendar features only, with expanding-window validation before final testing on the last 69 days.',
      stack: ['Python', 'Scikit-Learn'],
      verifiedMetrics: [
        { label: 'Holdout MAE', value: '£11,660.56' },
        { label: 'Weekly naive MAE', value: '£12,292.68' },
        { label: 'Holdout dates', value: '69' },
      ],
      repoUrl: 'https://github.com/satyamkr11/Thiranex_Task_4_Retail_Sales_Prediction',
      status: 'VERIFIED_CODE_REPO',
      statusLabel: 'Repository documented in research brief',
    },
    {
      id: 'machine-learning-projects',
      title: 'Machine Learning Projects',
      subtitle: 'Four Educational Notebooks',
      category: 'AI & Machine Learning',
      tags: ['Python', 'Notebooks', 'Clustering', 'TF-IDF', 'Neural Networks'],
      summary: 'Four educational notebooks covering gender classification, wine clustering, fake news classification, and neural network breast cancer classification.',
      problem: 'Practice classification, clustering, text features, and neural networks across different datasets.',
      solution: 'Implements logistic gender classification, K-means and hierarchical wine clustering, TF-IDF fake news classification, and neural network breast cancer classification.',
      stack: ['Python', 'Jupyter', 'Machine Learning'],
      verifiedMetrics: [
        { label: 'Notebook Count', value: '4' },
        { label: 'Topics', value: 'Classification, clustering, neural networks' },
        { label: 'Scope', value: 'Educational notebooks' },
      ],
      repoUrl: 'https://github.com/satyamkr11/machine-learning-projects',
      status: 'VERIFIED_CODE_REPO',
      statusLabel: 'Educational repository',
      cautionNotice: 'Learning and evaluation work using sample datasets.',
    },
    {
      id: 'aws-portfolio-deployment',
      title: 'AWS Portfolio Deployment',
      subtitle: 'EC2, Ubuntu, and Apache2',
      category: 'Cloud Infrastructure',
      tags: ['AWS EC2', 'Ubuntu', 'Apache2', 'HTML', 'CSS'],
      summary: 'A static HTML and CSS portfolio deployed through an AWS EC2 instance running Ubuntu and Apache2.',
      problem: 'Practice hosting a static website on cloud compute.',
      solution: 'Deploys a static portfolio with EC2, Ubuntu, and Apache2, with repository documentation for the server setup.',
      stack: ['AWS EC2', 'Ubuntu', 'Apache2', 'HTML', 'CSS'],
      verifiedMetrics: [
        { label: 'Operating System', value: 'Ubuntu' },
        { label: 'Web Server', value: 'Apache2' },
        { label: 'Cloud Compute', value: 'AWS EC2' },
      ],
      repoUrl: 'https://github.com/satyamkr11/aws-portfolio-website',
      status: 'VERIFIED_CODE_REPO',
      statusLabel: 'Documented deployment project',
    },
    {
      id: 'deloitte-telemetry-analytics',
      title: 'Deloitte Data Analytics Simulation',
      subtitle: 'Tableau and Excel Analysis',
      category: 'Data Intelligence',
      tags: ['Tableau', 'Excel', 'Data Analysis', 'Forage'],
      summary: 'Forage Deloitte job simulation with a Tableau dashboard for factory and device downtime, and Excel equality scoring.',
      problem: 'Explore factory downtime and workplace equality data in a simulated analytics engagement.',
      solution: 'Creates a Tableau downtime dashboard and an Excel equality-scoring exercise.',
      stack: ['Tableau', 'Excel'],
      verifiedMetrics: [
        { label: 'Tools', value: 'Tableau and Excel' },
        { label: 'Analysis', value: 'Downtime and equality scoring' },
        { label: 'Context', value: 'Forage job simulation' },
      ],
      repoUrl: 'https://github.com/satyamkr11/deloitte-data-analytics-job-simulation',
      status: 'VERIFIED_CODE_REPO',
      statusLabel: 'Job simulation repository',
    },
    {
      id: 'ankit-3d-portfolio',
      title: 'Ankit’s 3D Portfolio',
      subtitle: 'Collaborative Creative Engineering',
      category: 'Creative 3D Systems',
      tags: ['WebGL', 'Interactive 3D', 'Portfolio'],
      summary: 'Interactive 3D portfolio created for Ankit Kumar Yadav.',
      problem: 'Present Ankit’s portfolio through an interactive 3D experience.',
      solution: 'A separately hosted 3D portfolio for Ankit Kumar Yadav, credited as collaborative creative engineering.',
      stack: ['WebGL', 'Interactive 3D'],
      verifiedMetrics: [
        { label: 'Project For', value: 'Ankit Kumar Yadav' },
        { label: 'Category', value: 'Collaborative creative engineering' },
      ],
      repoUrl: 'https://github.com/satyamkr11/ankit-3d-portfolio',
      liveUrl: 'https://ankit-3d-portfolio.vercel.app',
      status: 'COLLABORATIVE_CREDIT',
      statusLabel: 'Built for Ankit Kumar Yadav',
      isCollaborativeCredit: true,
      cautionNotice: 'Created for friend Ankit Kumar Yadav. The academic details, achievements, and personal projects in this site belong to Ankit Kumar Yadav.',
    },
  ] as ProjectEvidence[],
  credentials: [
    {
      id: 'oracle-genai-pro', title: 'Oracle Cloud Infrastructure 2025 Certified Generative AI Professional',
      issuer: 'Oracle', date: '', tier: 'PRO_CERTIFICATION', status: 'VERIFIED_CERTIFICATE',
      details: 'Oracle professional certification in Generative AI.',
    },
    {
      id: 'deloitte-data-analytics-sim', title: 'Data Analytics Job Simulation',
      issuer: 'Deloitte / Forage', date: '', tier: 'ENTERPRISE_SIMULATION', status: 'JOB_SIMULATION',
      details: 'Deloitte Forage job simulation with Tableau and Excel exercises; not employment or an internship.',
    },
  ] as CredentialItem[],
  aspirationalSkills: [] as string[],
};
