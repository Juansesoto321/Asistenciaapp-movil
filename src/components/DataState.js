import React from 'react';
import LoadingIndicator from './LoadingIndicator';
import ErrorBanner from './ErrorBanner';
import EmptyState from './EmptyState';

/**
 * Decide qué mostrar según el estado del hook: cargando → error → vacío → contenido.
 * Así todas las pantallas manejan los 4 estados exigidos de la misma manera.
 */
export default function DataState({ loading, error, isEmpty, onRetry, emptyTitle, emptyMessage, children }) {
  if (loading) return <LoadingIndicator />;
  if (error) return <ErrorBanner message={error.message || 'Ocurrió un error inesperado.'} onRetry={onRetry} />;
  if (isEmpty) return <EmptyState title={emptyTitle} message={emptyMessage} />;
  return children;
}
