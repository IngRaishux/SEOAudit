import { blogIndexRoute } from '@/components/content/blogRoute';

const route = blogIndexRoute('en');

export const generateMetadata = route.generateMetadata;
export default route.Page;
