import { toolsIndexRoute } from '@/components/tools/routes';

const route = toolsIndexRoute('en');

export const generateMetadata = route.generateMetadata;
export default route.Page;
