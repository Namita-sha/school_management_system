import useDocumentTitle from '../hooks/useDocumentTitle';
export default function NotFoundPage() {
  useDocumentTitle('Page not found');
  return <div className="p-8 text-brand">Page not found</div>;
}