import { Navigate, useParams } from 'react-router';

/** `/exercise/:id` (old site) → `/exercises/:id`. */
export default function LegacyRedirect() {
  const { id } = useParams();
  return <Navigate to={id ? `/exercises/${id}` : '/exercises'} replace />;
}
