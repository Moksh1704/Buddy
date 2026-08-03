/**
 * Central company catalog.
 *
 * Job files reference these objects instead of duplicating company
 * details, so updating a company's name, logo, or metadata only
 * requires a change in one place. When a real backend is introduced,
 * this file is typically the first one replaced by a `GET /companies`
 * response — the shape below is designed to map onto that directly.
 */

export type CompanySize =
  | "51-200"
  | "201-1000"
  | "1001-5000"
  | "5000-10000"
  | "10000+";

export interface Company {
  id: string;
  name: string;
  logo: string;
  website: string;
  industry: string;
  companySize: CompanySize;
}

export const companies = {
  google: {
    id: "google",
    name: "Google",
    logo: "https://logo.clearbit.com/google.com",
    website: "https://careers.google.com",
    industry: "Internet & Cloud Services",
    companySize: "10000+",
  },
  microsoft: {
    id: "microsoft",
    name: "Microsoft",
    logo: "https://logo.clearbit.com/microsoft.com",
    website: "https://careers.microsoft.com",
    industry: "Enterprise Software & Cloud",
    companySize: "10000+",
  },
  amazon: {
    id: "amazon",
    name: "Amazon",
    logo: "https://logo.clearbit.com/amazon.com",
    website: "https://amazon.jobs",
    industry: "E-commerce & Cloud Infrastructure",
    companySize: "10000+",
  },
  adobe: {
    id: "adobe",
    name: "Adobe",
    logo: "https://logo.clearbit.com/adobe.com",
    website: "https://careers.adobe.com",
    industry: "Creative & Digital Media Software",
    companySize: "10000+",
  },
  atlassian: {
    id: "atlassian",
    name: "Atlassian",
    logo: "https://logo.clearbit.com/atlassian.com",
    website: "https://www.atlassian.com/company/careers",
    industry: "Collaboration & DevOps Software",
    companySize: "5000-10000",
  },
  oracle: {
    id: "oracle",
    name: "Oracle",
    logo: "https://logo.clearbit.com/oracle.com",
    website: "https://careers.oracle.com",
    industry: "Enterprise Software & Databases",
    companySize: "10000+",
  },
  nvidia: {
    id: "nvidia",
    name: "NVIDIA",
    logo: "https://logo.clearbit.com/nvidia.com",
    website: "https://www.nvidia.com/en-us/about-nvidia/careers/",
    industry: "Semiconductors & AI Computing",
    companySize: "10000+",
  },
  intel: {
    id: "intel",
    name: "Intel",
    logo: "https://logo.clearbit.com/intel.com",
    website: "https://jobs.intel.com",
    industry: "Semiconductors & Hardware",
    companySize: "10000+",
  },
  zoho: {
    id: "zoho",
    name: "Zoho",
    logo: "https://logo.clearbit.com/zoho.com",
    website: "https://www.zoho.com/careers.html",
    industry: "SaaS & Business Software",
    companySize: "5000-10000",
  },
  freshworks: {
    id: "freshworks",
    name: "Freshworks",
    logo: "https://logo.clearbit.com/freshworks.com",
    website: "https://www.freshworks.com/company/careers/",
    industry: "SaaS & Customer Engagement Software",
    companySize: "1001-5000",
  },
  phonepe: {
    id: "phonepe",
    name: "PhonePe",
    logo: "https://logo.clearbit.com/phonepe.com",
    website: "https://www.phonepe.com/careers/",
    industry: "Fintech & Digital Payments",
    companySize: "1001-5000",
  },
  razorpay: {
    id: "razorpay",
    name: "Razorpay",
    logo: "https://logo.clearbit.com/razorpay.com",
    website: "https://razorpay.com/jobs/",
    industry: "Fintech & Payments Infrastructure",
    companySize: "1001-5000",
  },
  swiggy: {
    id: "swiggy",
    name: "Swiggy",
    logo: "https://logo.clearbit.com/swiggy.com",
    website: "https://careers.swiggy.com",
    industry: "Food Delivery & Logistics",
    companySize: "1001-5000",
  },
  flipkart: {
    id: "flipkart",
    name: "Flipkart",
    logo: "https://logo.clearbit.com/flipkart.com",
    website: "https://www.flipkartcareers.com",
    industry: "E-commerce",
    companySize: "10000+",
  },
  meesho: {
    id: "meesho",
    name: "Meesho",
    logo: "https://logo.clearbit.com/meesho.com",
    website: "https://careers.meesho.com",
    industry: "E-commerce & Social Commerce",
    companySize: "1001-5000",
  },
  paytm: {
    id: "paytm",
    name: "Paytm",
    logo: "https://logo.clearbit.com/paytm.com",
    website: "https://paytm.com/careers",
    industry: "Fintech & Digital Payments",
    companySize: "5000-10000",
  },
  cred: {
    id: "cred",
    name: "CRED",
    logo: "https://logo.clearbit.com/cred.club",
    website: "https://careers.cred.club",
    industry: "Fintech & Consumer Credit",
    companySize: "201-1000",
  },
  uber: {
    id: "uber",
    name: "Uber",
    logo: "https://logo.clearbit.com/uber.com",
    website: "https://www.uber.com/us/en/careers/",
    industry: "Mobility & Logistics Technology",
    companySize: "10000+",
  },
  airbnb: {
    id: "airbnb",
    name: "Airbnb",
    logo: "https://logo.clearbit.com/airbnb.com",
    website: "https://careers.airbnb.com",
    industry: "Travel & Hospitality Technology",
    companySize: "5000-10000",
  },
  salesforce: {
    id: "salesforce",
    name: "Salesforce",
    logo: "https://logo.clearbit.com/salesforce.com",
    website: "https://careers.salesforce.com",
    industry: "Enterprise CRM & Cloud Software",
    companySize: "10000+",
  },
} as const satisfies Record<string, Company>;

export type CompanyKey = keyof typeof companies;