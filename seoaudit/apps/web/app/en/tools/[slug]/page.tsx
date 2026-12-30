import { toolRoute } from '@/components/tools/routes';

const route = toolRoute('en');

// Solo las herramientas publicadas; cualquier otro slug responde 404
export const dynamicParams = false;
export const generateStaticParams = route.generateStaticParams;
export const generateMetadata = route.generateMetadata;
export default route.Page;
