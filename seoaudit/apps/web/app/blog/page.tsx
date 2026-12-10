import { blogIndexRoute } from '@/components/content/blogRoute';

const route = blogIndexRoute('es');

export const generateMetadata = route.generateMetadata;
export default route.Page;
