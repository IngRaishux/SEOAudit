import { contentRoute } from '@/components/content/routes';

const route = contentRoute('post', 'en');

// Solo los slugs publicados; cualquier otro responde 404
export const dynamicParams = false;
export const generateStaticParams = route.generateStaticParams;
export const generateMetadata = route.generateMetadata;
export default route.Page;
